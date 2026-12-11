const fs = require('node:fs');
const assert = require('node:assert/strict');
const test = require('node:test');
const crypto = require('node:crypto');
const path = require('node:path');
const repositoryRoot = path.resolve(__dirname, '../../..');
const { spawnSync } = require('node:child_process');
const base = 'http://127.0.0.1:8793/v1/';
const root = 'projects/demo-feedback13-' + crypto.randomBytes(4).toString('hex') + '/databases/(default)/documents';
const planner = fs.readFileSync(repositoryRoot + '/' + 'n8n/code/quota-planner.js', 'utf8');
const contextCode = fs.readFileSync(repositoryRoot + '/' + 'n8n/code/quota-context.js', 'utf8');


/** Sends REST requests only to the loopback emulator. */
async function request(path, body) {
  const response = await fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { statusCode: response.status, body: await response.json() };
}


/** Reads the three authoritative documents. */
async function read(context) {
  return request(root + ':batchGet', { documents: Object.values(context.names) });
}


/** Executes the exact Code-node planner against a response. */
function plan(context, response) {
  return new Function('$input', '$', planner)({ all: () => [{ json: response }] },
    () => ({ itemMatching: () => ({ json: context }) }))[0].json;
}


/** Runs bounded compare-and-swap reconciliation, including accepted lost responses. */
async function run(context) {
  for (let attempt = 0; attempt <= 8; attempt++) {
    const result = plan({ ...context, attempt }, await read(context));
    if (!result.writes.length) return result;
    const response = await request(root + ':commit', { writes: result.writes });
    const reconcile = fs.readFileSync(repositoryRoot + '/' + 'n8n/code/quota-reconcile.js', 'utf8');
    new Function('$input', '$', reconcile)({ all: () => [{ json: response }] }, () => ({ itemMatching: () => ({ json: context }) }));
  }
  throw new Error('Unresolved quota');
}


/** Seeds a unique test mail; production paths cannot be supplied. */
async function fixture(date, label, completed = null) {
  const id = crypto.createHash('sha256').update(label).digest('hex');
  const mail = { name: root + '/issue-collector-mails/' + id, fields: {
    status: { stringValue: 'processing' }, executionId: { stringValue: '123' },
    aiAttemptCount: { integerValue: '0' }, confirmationStatus: { stringValue: 'sent' }, confirmationMessageId: { stringValue: 'preserve-me' } } };
  const writes = [{ update: mail, currentDocument: { exists: false } }];
  if (completed !== null) writes.push({ update: { name: root + '/issue-collector-daily-limits/' + date,
    fields: { dailyLimit: { integerValue: '10' }, reservedCount: { integerValue: '0' }, completedCount: { integerValue: String(completed) } } } });
  assert.equal((await request(root + ':commit', { writes })).statusCode, 200);
  const input = { action: 'reserve', data: { reservation: mail, limitDate: date, validation: { valid: true } }, ticketFields: { title: { stringValue: label } } };
  return new Function('$input', '$now', contextCode)({ all: () => [{ json: input }] },
    { toUTC: () => ({ toISO: () => '2026-12-08T23:59:00Z' }) })[0].json;
}


test('concurrent requests admit exactly one remaining slot and preserve the limit', async () => {
  const first = await fixture('2026-01-01', 'race-0', 9);
  const others = await Promise.all(Array.from({ length: 11 }, (_, i) => fixture('2026-01-01', 'race-' + (i + 1))));
  const results = await Promise.all([first, ...others].map(run));
  assert.equal(results.filter(result => result.disposition === 'reserved').length, 1);
  assert.equal(results.filter(result => result.disposition === 'limit').length, 11);
});


test('duplicate quota operations and completion create only one ticket', async () => {
  const context = await fixture('2026-01-02', 'duplicate', 0);
  await Promise.all([run(context), run(context)]);
  const completed = await Promise.all([run({ ...context, action: 'complete' }), run({ ...context, action: 'complete' })]);
  assert.ok(completed.every(result => result.disposition === 'completed'));
  assert.equal(completed[0].data.reservation.fields.confirmationMessageId.stringValue, 'preserve-me');
  const counter = (await read(context)).body.find(row => row.found?.name === context.names.counter).found;
  assert.equal(counter.fields.reservedCount.integerValue, '0');
  assert.equal(counter.fields.completedCount.integerValue, '1');
});


test('failure release is idempotent and preserves other reservations', async () => {
  const context = await fixture('2026-01-03', 'release', 0);
  const other = await fixture('2026-01-03', 'other');
  await run(context);
  await run(other);
  await Promise.all([run({ ...context, action: 'release' }), run({ ...context, action: 'release' })]);
  await assert.rejects(run({ ...context, action: 'complete' }), /fenced/);
  const counter = (await read(context)).body.find(row => row.found?.name === context.names.counter).found;
  assert.equal(counter.fields.reservedCount.integerValue, '1');
  assert.equal(counter.fields.completedCount.integerValue, '0');
});


test('accepted commit with lost response is reconciled without releasing its completed slot', async () => {
  const context = await fixture('2026-01-04', 'lost-response', 0);
  await run(context);
  const pending = plan({ ...context, action: 'complete' }, await read(context));
  assert.equal((await request(root + ':commit', { writes: pending.writes })).statusCode, 200);
  const recovered = await run({ ...context, action: 'release' });
  assert.equal(recovered.disposition, 'completed');
});


test('release and late completion cannot both win', async () => {
  const context = await fixture('2026-01-05', 'fence-race', 0);
  await run(context);
  const response = await read(context);
  const release = plan({ ...context, action: 'release' }, response);
  const complete = plan({ ...context, action: 'complete' }, response);
  const results = await Promise.all([release, complete].map(result => request(root + ':commit', { writes: result.writes })));
  assert.equal(results.filter(result => result.statusCode === 200).length, 1);
  const final = await run({ ...context, action: 'release' });
  assert.ok(['released', 'completed'].includes(final.disposition));
});


test('missing counter creation survives concurrent first requests', async () => {
  const contexts = await Promise.all([fixture('2026-01-06', 'first-a'), fixture('2026-01-06', 'first-b')]);
  const result = await Promise.all(contexts.map(run));
  assert.ok(result.every(item => item.disposition === 'reserved'));
});


test('recovery after a new day uses the stored old date and preserves the new day', async () => {
  const old = await fixture('2026-01-07', 'old-day', 0);
  const next = await fixture('2026-01-08', 'new-day', 0);
  await run(old);
  await run(next);
  await run(JSON.parse(JSON.stringify({ ...old, action: 'release' })));
  const counter = (await read(next)).body.find(row => row.found?.name === next.names.counter).found;
  assert.equal(counter.fields.reservedCount.integerValue, '1');
});


test('incomplete reads and wrong owners never produce a write', async () => {
  const context = await fixture('2026-01-09', 'wrong-owner', 0);
  assert.throws(() => plan(context, { statusCode: 503, body: [] }), /snapshot/);
  assert.throws(() => plan(context, { statusCode: 200, body: [] }), /Incomplete/);
  const response = await read(context);
  assert.throws(() => plan({ ...context, owner: '999' }, response), /owner/);
});


test('a fresh process recovers a persisted reservation without resetting its counter', async () => {
  const context = await fixture('2026-01-10', 'restart', 3);
  await run(context);
  const child = spawnSync(process.execPath, [path.join(repositoryRoot, 'tests/integration/feedback13/quota_restart_probe.cjs'),
    Buffer.from(JSON.stringify(context)).toString('base64url')], { encoding: 'utf8' });
  assert.equal(child.status, 0, child.stderr);
  assert.equal(child.stdout.trim(), 'released');
  const counter = (await read(context)).body.find(row => row.found?.name === context.names.counter).found;
  assert.equal(counter.fields.reservedCount.integerValue, '0');
  assert.equal(counter.fields.completedCount.integerValue, '3');
});


test('stale release after another commit cannot decrement a completed slot', async () => {
  const context = await fixture('2026-01-11', 'stale-release', 2);
  await run(context);
  const stale = plan({ ...context, action: 'release' }, await read(context));
  await run({ ...context, action: 'complete' });
  assert.notEqual((await request(root + ':commit', { writes: stale.writes })).statusCode, 200);
  assert.equal((await run({ ...context, action: 'release' })).disposition, 'completed');
});


test('unclear uncommitted write can be fenced and repeated without losing a slot', async () => {
  const context = await fixture('2026-01-12', 'uncommitted', 0);
  await run(context);
  const stale = plan({ ...context, action: 'complete' }, await read(context));
  await run({ ...context, action: 'release' });
  assert.notEqual((await request(root + ':commit', { writes: stale.writes })).statusCode, 200);
  assert.equal((await run({ ...context, action: 'release' })).disposition, 'released');
});


test('bounded conflict recovery still recognizes an accepted final write', async () => {
  const context = await fixture('2026-01-13', 'bounded', 0);
  const response = await read(context);
  assert.throws(() => plan({ ...context, attempt: 8 }, response), /unresolved/);
  await run(context);
  assert.equal(plan({ ...context, attempt: 8 }, await read(context)).disposition, 'reserved');
});



test('AI failure releases the slot once while retaining AI count and receipt', async () => {
  const context = await fixture('2026-02-01', 'ai-failure-count', 2);
  await run(context);
  const start = {...context, action:'start-ai', aiAttemptId:'1601'};
  await run(start);
  await run(start);
  await run({...context, action:'release'});
  await run({...context, action:'release'});
  const rows=(await read(context)).body;
  const mail=rows.find(r=>r.found?.name===context.names.mail).found;
  const counter=rows.find(r=>r.found?.name===context.names.counter).found;
  assert.equal(mail.fields.aiAttemptCount.integerValue,'1');
  assert.equal(mail.fields.confirmationMessageId.stringValue,'preserve-me');
  assert.equal(mail.fields.status.stringValue,'manual_review');
  assert.equal(counter.fields.reservedCount.integerValue,'0');
  assert.equal(counter.fields.completedCount.integerValue,'2');
  assert.ok(rows.some(r=>r.missing===context.names.ticket));
});

test('invalid atomic completion writes no partial ticket or completed count', async () => {
  const context=await fixture('2026-02-02','bad-write',3);
  await run(context);
  const pending=plan({...context,action:'complete'},await read(context));
  pending.writes[0].currentDocument={updateTime:'2000-01-01T00:00:00Z'};
  const rejected=await request(root+':commit',{writes:pending.writes});
  assert.notEqual(rejected.statusCode,200);
  const rows=(await read(context)).body;
  assert.ok(rows.some(r=>r.missing===context.names.ticket));
  const counter=rows.find(r=>r.found?.name===context.names.counter).found;
  assert.equal(counter.fields.completedCount.integerValue,'3');
  assert.equal(counter.fields.reservedCount.integerValue,'1');
  await run({...context,action:'release'});
  const final=(await read(context)).body.find(r=>r.found?.name===context.names.counter).found;
  assert.equal(final.fields.reservedCount.integerValue,'0');
  assert.equal(final.fields.completedCount.integerValue,'3');
});
