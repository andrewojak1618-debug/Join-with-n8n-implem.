const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../n8n');
const main = require('../n8n/issue-collector-v2-draft.json');
const quota = require('../n8n/collector-v2-quota.json');
const recovery = require('../n8n/collector-v2-recovery.json');
const node = name => main.nodes.find(item => item.name === name);


/** Executes a small n8n Code node with isolated input and linked context. */
function run(file, input, context = {}) {
  const code = fs.readFileSync(path.join(root, 'code', file), 'utf8');
  return new Function('$input', '$', '$now', code)({ all: () => [{ json: input }] },
    () => ({ itemMatching: () => ({ json: context }) }),
    { toUTC: () => ({ toISO: () => '2026-12-08T23:00:00Z' }) })[0].json;
}


test('quota exports contain the exact source, remain inactive and have explicit output', () => {
  const files = { 'Kontingent-Kontext': 'quota-context.js', 'Kontingent planen': 'quota-planner.js', 'Schreibergebnis abgleichen': 'quota-reconcile.js' };
  for (const [name, file] of Object.entries(files)) {
    assert.equal(quota.nodes.find(item => item.name === name).parameters.jsCode, fs.readFileSync(path.join(root, 'code', file), 'utf8'));
  }
  assert.equal(quota.connections['Schreiben erforderlich?'].main[1][0].node, 'Kontingent-Ergebnis');
  for (const workflow of [main, quota, recovery]) {
    assert.equal(workflow.active, false);
    assert.ok(workflow.nodes.every(item => !item.credentials));
    const names = new Set(workflow.nodes.map(item => item.name));
    for (const [source, outputs] of Object.entries(workflow.connections)) {
      assert.ok(names.has(source));
      for (const branches of Object.values(outputs)) for (const branch of branches) for (const edge of branch) assert.ok(names.has(edge.node));
    }
  }
});


test('technical and validation failures use the same release operation before stopping', () => {
  assert.equal(node('Basic LLM Chain').onError, 'continueErrorOutput');
  assert.equal(main.connections['Basic LLM Chain'].main[1][0].node, 'KI-Fehler freigeben');
  assert.equal(main.connections['Ticketdaten gültig?'].main[1][0].node, 'Validierung freigeben');
  for (const name of ['Tagesplatz reservieren', 'Ticket und Tageszähler speichern', 'Tagesplatz nach KI-Fehler klären', 'Tagesplatz nach Validierung klären']) {
    assert.equal(node(name).parameters.workflowId.value, quota.id);
    assert.equal(node(name).parameters.options.waitForSubWorkflow, true);
  }
});


test('mail send intent is persisted first and recovery never sends mail or creates tickets', () => {
  assert.match(node('Mail reservieren HTTP').parameters.jsonBody, /confirmationStatus.*sending/);
  assert.ok(recovery.nodes.every(item => !item.type.endsWith('.gmail') && !item.type.endsWith('.httpRequest')));
  const input = JSON.parse(recovery.nodes.find(item => item.name === 'Gespeicherte Identität eintragen').parameters.jsonOutput);
  assert.equal(input.action, 'release');
  assert.throws(() => run('quota-context.js', input), /Invalid quota context/);
});


test('reconciliation distinguishes conflict codes from malformed or unauthorized writes', () => {
  for (const statusCode of [401, 403, 404]) assert.throws(() => run('quota-reconcile.js', { statusCode }));
  assert.throws(() => run('quota-reconcile.js', { statusCode: 400, body: { error: { status: 'INVALID_ARGUMENT' } } }));
  for (const statusCode of [400, 409, 412]) {
    assert.equal(run('quota-reconcile.js', { statusCode, body: { error: { status: 'FAILED_PRECONDITION' } } }, { attempt: 2 }).attempt, 2);
  }
  assert.equal(run('quota-reconcile.js', { error: { message: 'connection closed' } }, { attempt: 2 }).attempt, 2);
});


test('context retains the reservation day and rejects malformed identity or dates', () => {
  const input = { action: 'release', data: { reservation: { name: 'projects/demo-test/databases/(default)/documents/issue-collector-mails/' + 'a'.repeat(64),
    executionId: '23' }, quota: { date: '2026-12-07' }, limitDate: '2026-12-08' } };
  assert.equal(run('quota-context.js', input).date, '2026-12-07');
  input.data.quota.date = '2026-02-31';
  assert.throws(() => run('quota-context.js', input), /Invalid quota date/);
});
