const assert = require('node:assert/strict');
const test = require('node:test');
const workflow = require('../n8n/issue-collector-v2.json');
const node = name => workflow.nodes.find(entry => entry.name === name);

/** Evaluates an actual n8n condition with an isolated response.
 * @param {string} name - Condition node.
 * @param {object} response - Mock API response.
 * @returns {boolean} Gate result.
 */
function condition(name, response) {
  const expression = node(name).parameters.conditions.conditions[0].leftValue;
  return new Function('$json', 'return ' + expression.slice(3, -2))(response);
}


/** Executes actual Code-node source against isolated linked data.
 * @param {string} name - Code node.
 * @param {object[]} input - Input JSON items.
 * @param {object} linked - Prior-node fixtures.
 * @returns {object[]} Node output.
 */
function run(name, input, linked = {}) {
  const lookup = key => ({ itemMatching: index => ({ json: linked[key][index] }) });
  return new Function('$input', '$', '$now', node(name).parameters.jsCode)(
    { all: () => input.map(json => ({ json })) }, lookup,
    { toUTC: () => ({ toISO: () => '2026-12-06T12:00:00.000Z' }) });
}


/** Creates synthetic valid ticket data without personal information.
 * @returns {object} Valid mail.
 */
function mail() {
  return { ticket: { hasActionableRequest: true, sourceQuote: 'Bitte Regal bauen',
    title: 'Regal bauen', description: 'Bitte Regal bauen', issueType: 'feature',
    category: 'user-story', priority: 'medium', subtasks: [], deadline: null },
    gmailMessageId: 'message', mailMessageId: '<message@example.com>', senderEmail: 'demo@example.com',
    senderName: 'Demo', emailSubject: 'Regal', emailBody: 'Bitte Regal bauen. Priorität: hoch.\nUnteraufgaben: Holz und Schrauben',
    deduplicationKey: 'key', reservationId: 'a'.repeat(64),
    reservation: { name: 'reservation', updateTime: 'after-ack-and-quota' },
    quota: { state: 'reserved', counterName: 'counter' }, validation: { valid: true } };
}


/** Creates a versioned quota fixture.
 * @param {number} reserved - Reserved slots.
 * @param {number} completed - Completed slots.
 * @returns {object} Counter document.
 */
function counter(reserved = 1, completed = 9) {
  return { name: 'counter', updateTime: 'counter-version', fields: {
    reservedCount: { integerValue: String(reserved) }, completedCount: { integerValue: String(completed) },
    dailyLimit: { integerValue: '10' } } };
}


test('V2 export remains inactive, credential-free and has no dangling graph or expression references', () => {
  assert.equal(workflow.active, false);
  const names = new Set(workflow.nodes.map(entry => entry.name));
  assert.equal(names.size, workflow.nodes.length);
  for (const entry of workflow.nodes) {
    assert.equal(entry.credentials, undefined);
    for (const match of JSON.stringify(entry.parameters).matchAll(/\$\('([^']+)'\)/g)) assert.ok(names.has(match[1]), match[1]);
  }
  for (const [source, outputs] of Object.entries(workflow.connections)) {
    assert.ok(names.has(source));
    for (const branches of Object.values(outputs)) for (const branch of branches)
      for (const edge of branch) assert.ok(names.has(edge.node), edge.node);
  }
});

test('duplicate gate rejects authentication and unexpected failures', () => {
  assert.equal(condition('Reservierung erfolgreich?', { statusCode: 200 }), true);
  assert.equal(condition('Reservierung erfolgreich?', { statusCode: 409, body: { error: { status: 'ALREADY_EXISTS' } } }), false);
  for (const statusCode of [401, 403, 429, 500, 409]) assert.throws(() => condition('Reservierung erfolgreich?', { statusCode }));
});

test('receipt is truthful and rejects header injection', () => {
  const result = run('Eingangsbestätigung vorbereiten', [{ from: { value: [{ address: 'demo@example.com' }] }, reservation: { name: 'reservations/' + 'a'.repeat(64) } }]);
  const body = Buffer.from(result[0].json.raw, 'base64url').toString('utf8');
  assert.match(body, /Auto-Submitted: auto-replied/);
  assert.match(body, /Ein Ticket wurde noch nicht zugesagt/);
  assert.ok(body.includes('Referenz: mail-' + 'a'.repeat(64)));
  assert.throws(() => run('Eingangsbestätigung vorbereiten', [{ from: { value: [{ address: 'a@example.com\r\nBcc: other@example.com' }] } }]));
});

test('receipt refuses missing references instead of sending an untraceable acknowledgement', () => {
  assert.throws(() => run('Eingangsbestätigung vorbereiten', [{ from: { value: [{ address: 'demo@example.com' }] } }]));
});

test('duplicate ends before acknowledgement and send failures have no blind retry path', () => {
  assert.equal(workflow.connections['Reservierung erfolgreich?'].main[1], undefined);
  const send = node('Eingangsbestätigung senden');
  assert.notEqual(send.retryOnFail, true);
  assert.equal(send.onError, undefined);
  assert.equal(send.parameters.options.response.response.neverError, false);
  assert.equal(workflow.connections[send.name].main.length, 1);
});

test('success route acknowledges before AI and archives only after the atomic commit', () => {
  const route = [];
  let name = 'Gmail Trigger';
  while (name) {
    assert.ok(!route.includes(name), 'cycle');
    route.push(name);
    name = workflow.connections[name]?.main?.[0]?.[0]?.node;
  }
  assert.ok(route.indexOf('Bestätigung als versendet speichern') < route.indexOf('Basic LLM Chain'));
  assert.ok(route.indexOf('Ticket und Tageszähler speichern') < route.indexOf('Eingangsmail archivieren'));
});

test('explicit high priority and Holz/Schrauben survive validation and the atomic ticket write', () => {
  const validated = run('Ticketdaten prüfen', [mail()])[0].json;
  assert.equal(validated.validation.valid, true);
  assert.equal(validated.ticket.priority, 'urgent');
  assert.deepEqual(validated.ticket.subtasks, ['Holz', 'Schrauben']);
  const writes = run('Ticketabschluss vorbereiten', [counter()], { 'Ticketdaten gültig?': [validated] })[0].json.commit.writes;
  assert.equal(writes.length, 3);
  assert.equal(writes[0].update.fields.priority.stringValue, 'urgent');
  assert.deepEqual(writes[0].update.fields.subtasks.arrayValue.values.map(value => value.mapValue.fields.title.stringValue), ['Holz', 'Schrauben']);
  assert.equal(writes[1].update.fields.completedCount.integerValue, '10');
  assert.equal(writes[2].currentDocument.updateTime, 'after-ack-and-quota');
  assert.ok(!writes[2].updateMask.fieldPaths.includes('confirmationStatus'));
  assert.equal(writes[2].update.fields.confirmationStatus, undefined);
});

test('quota blocks an eleventh ticket and invalid finalization', () => {
  assert.equal(condition('Tageskontingent frei?', { disposition: 'limit' }), false);
  assert.equal(condition('Tageskontingent frei?', { disposition: 'reserved' }), true);
  assert.throws(() => condition('Tageskontingent frei?', { disposition: 'released' }));
  assert.throws(() => run('Ticketabschluss vorbereiten', [counter(1, 10)], { 'Ticketdaten gültig?': [mail()] }));
  assert.throws(() => run('Ticketabschluss vorbereiten', [counter(0, 9)], { 'Ticketdaten gültig?': [mail()] }));
});

test('the submission has exactly one Gmail intake and no pinned workflow data', () => {
  const fs = require('node:fs');
  const files = fs.readdirSync(__dirname + '/../n8n', { recursive: true });
  const intake = [];
  for (const file of files.filter(name => name.endsWith('.json'))) {
    const item = require('../n8n/' + file);
    assert.equal(Object.keys(item.pinData || {}).length, 0);
    for (const entry of item.nodes) {
      assert.equal(entry.credentials, undefined);
      if (entry.type === 'n8n-nodes-base.gmailTrigger') intake.push(file);
    }
  }
  assert.deepEqual(intake, ['issue-collector-v2.json']);
  assert.equal(workflow.name, 'Join – Issue Collector V2 – Neuaufbau');
});
