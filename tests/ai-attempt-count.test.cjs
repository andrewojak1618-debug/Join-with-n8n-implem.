const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const main = require('../n8n/issue-collector-v2.json');
const source = fs.readFileSync(__dirname + '/../n8n/code/quota-planner.js', 'utf8');


/** Creates versioned documents for a reserved mail.
 * @returns {Object} Isolated context and Firestore response rows.
 */
// Every test owns its fixtures.
function fixture() {
  const context = { action: 'start-ai', aiAttemptId: '44', owner: '42', date: '2026-12-08',
    id: 'a', attempt: 0, now: '2026-12-08T19:00:00Z', data: {},
    names: { mail: 'mail', counter: 'counter', ticket: 'ticket' } };
  const mail = { name: 'mail', updateTime: 'm1', fields: {
    status: { stringValue: 'processing' }, quotaState: { stringValue: 'reserved' },
    executionId: { stringValue: '42' }, confirmationStatus: { stringValue: 'sent' },
    confirmationMessageId: { stringValue: 'original-ack' }, aiAttemptCount: { integerValue: '0' } } };
  const counter = { name: 'counter', updateTime: 'c1', fields: { dailyLimit: { integerValue: '10' },
    reservedCount: { integerValue: '1' }, completedCount: { integerValue: '0' } } };
  return { context, mail, counter };
}


/** Runs the exported planner against authoritative fixture documents.
 * @param {Object} data Fixture state.
 * @returns {Object} Planned writes or reconciled result.
 */
// No network or production data is used.
function plan(data) {
  const body = [{ found: data.mail }, { found: data.counter }, { missing: 'ticket' }];
  return new Function('$input', '$', source)(
    { all: () => [{ json: { statusCode: 200, body } }] },
    () => ({ itemMatching: () => ({ json: data.context }) }))[0].json;
}


test('AI start is durable, version guarded and preserves receipt and quota fields', () => {
  const result = plan(fixture());
  const write = result.writes[0];
  assert.equal(write.update.fields.aiAttemptCount.integerValue, '1');
  assert.equal(write.update.fields.aiAttemptExecutionId.stringValue, '44');
  assert.equal(write.currentDocument.updateTime, 'm1');
  assert.deepEqual(write.updateMask.fieldPaths, ['aiAttemptCount', 'aiAttemptExecutionId', 'aiStartedAt']);
  assert.deepEqual(result.writes[1], { verify: 'counter', currentDocument: { updateTime: 'c1' } });
});


test('lost commit response reconciles the same attempt without another increment', () => {
  const data = fixture();
  Object.assign(data.mail.fields, plan(data).writes[0].update.fields);
  const result = plan(data);
  assert.equal(result.disposition, 'ai-started');
  assert.equal(result.writes.length, 0);
  assert.equal(result.data.reservation.fields.aiAttemptCount.integerValue, '1');
  assert.equal(result.data.reservation.fields.confirmationMessageId.stringValue, 'original-ack');
});


test('a different explicit execution increments the existing count once', () => {
  const data = fixture();
  Object.assign(data.mail.fields, plan(data).writes[0].update.fields);
  data.context.aiAttemptId = '45';
  assert.equal(plan(data).writes[0].update.fields.aiAttemptCount.integerValue, '2');
});


test('invalid counts and start identities stop before AI', () => {
  for (const raw of [undefined, '-1', '1.2', 'NaN', '9007199254740991']) {
    const data = fixture();
    data.mail.fields.aiAttemptCount = { integerValue: raw };
    assert.throws(() => plan(data), /Invalid AI attempt count/);
  }
  const data = fixture();
  data.context.aiAttemptId = '';
  assert.throws(() => plan(data), /Invalid AI attempt identity/);
});


test('unconfirmed, released, limited and owner-changed mail cannot start AI', () => {
  for (const [field, value] of [['confirmationStatus', 'sending'], ['quotaState', 'released'],
    ['status', 'limit_reached'], ['executionId', 'other']]) {
    const data = fixture();
    data.mail.fields[field] = { stringValue: value };
    assert.throws(() => plan(data));
  }
});


test('main path persists start after quota and before the model; limit path bypasses it', () => {
  const next = name => main.connections[name].main[0][0].node;
  assert.equal(next('Tageskontingent frei?'), 'KI-Start anfordern');
  assert.equal(next('KI-Start anfordern'), 'KI-Start speichern');
  assert.equal(next('KI-Start speichern'), 'Maildaten mit Tagesplatz bereitstellen');
  assert.equal(next('Maildaten mit Tagesplatz bereitstellen'), 'Basic LLM Chain');
  assert.notEqual(main.connections['Tageskontingent frei?'].main[1][0].node, 'KI-Start anfordern');
  assert.equal(main.nodes.find(node => node.name === 'Basic LLM Chain').retryOnFail, false);
});

test('release protects the ticket and both versions while freeing exactly one slot', () => {
  const data = fixture();
  data.context.action = 'release';
  data.counter.fields.reservedCount.integerValue = '2';
  const [mail, ticket, counter] = plan(data).writes;
  assert.equal(mail.currentDocument.updateTime, 'm1');
  assert.equal(mail.update.fields.status.stringValue, 'manual_review');
  assert.equal(mail.update.fields.quotaState.stringValue, 'released');
  assert.deepEqual(ticket, { verify: 'ticket', currentDocument: { exists: false } });
  assert.equal(counter.currentDocument.updateTime, 'c1');
  assert.deepEqual(counter.update.fields, { reservedCount: { integerValue: '1' } });
});

test('release rejects an empty counter and never releases twice', () => {
  const data = fixture();
  data.context.action = 'release';
  data.counter.fields.reservedCount.integerValue = '0';
  assert.throws(() => plan(data), /No reserved slot/);
  data.mail.fields.quotaState.stringValue = 'released';
  assert.deepEqual(plan(data).writes, []);
});
