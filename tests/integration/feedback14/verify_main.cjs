const assert = require('node:assert/strict');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { parse } = require(require.resolve('flatted', { paths: ['/usr/local/lib/node_modules/n8n'] }));
const db = new DatabaseSync('/tmp/feedback13-runtime/.n8n/database.sqlite', { readOnly: true });
const root = 'projects/demo-feedback14-main/databases/(default)/documents';
const api = 'http://host.docker.internal:8793/v1/';
const results = [];
const tickets = [];

/** Führt ausschließlich synthetische Nachrichten durch den isolierten Test-WebHook. */
async function send(key, body, receipt) {
  const before = db.prepare('select max(id) as id from execution_entity').get().id || 0;
  const mail = { id: 'synthetic-' + key, messageId: '<feedback14-' + key + '@example.com>',
    subject: 'Regal bauen', text: 'Bitte Regal bauen. ' + body + '\nPriorität: hoch.\nUnteraufgaben: Holz und Schrauben',
    internalDate: receipt ? String(Date.parse(receipt)) : undefined,
    from: { value: [{ address: 'demo@example.com', name: 'Demo' }] } };
  const response = await fetch('http://127.0.0.1:5693/webhook/feedback14-main', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mail) });
  assert.equal(response.status, 200);
  return waitForExecution(before);
}

/** Wartet begrenzt auf das Ergebnis der eigenen isolierten Ausführung. */
async function waitForExecution(before) {
  for (let count = 0; count < 60; count++) {
    const row = db.prepare('select id,status from execution_entity where workflowId=? and id>? order by id desc limit 1').get('JoinFeedback14MainTest', before);
    if (row && ['success', 'error'].includes(row.status)) {
      const result = parse(db.prepare('select data from execution_data where executionId=?').get(row.id).data).resultData;
      return { ...row, result };
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  throw new Error('Isolated execution timed out');
}

/** Liest ein tatsächlich gespeichertes Emulator-Dokument. */
async function read(name) {
  const response = await fetch(api + name);
  assert.equal(response.status, 200, name);
  return response.json();
}

/** Vergleicht gespeicherte Ticketfelder einschließlich der bisherigen Regressionen. */
async function checkStored(data, expected) {
  const stored = await read(root + '/tasks/mail-' + data.reservationId);
  assert.equal(stored.fields.dueDate.stringValue ?? null, expected);
  assert.equal(stored.fields.priority.stringValue, 'urgent');
  assert.deepEqual(stored.fields.subtasks.arrayValue.values.map(value => value.mapValue.fields.title.stringValue), ['Holz', 'Schrauben']);
  tickets.push({ id: stored.name.split('/').pop(), dueDate: expected, fields: stored.fields });
}

/** Prüft Ausleitung, erhaltene Prüfgründe und ausbleibende Ticketanlage. */
async function checkReview(data, run) {
  assert.ok(run['Mail zur manuellen Prüfung markieren']);
  const reservation = await read(root + '/issue-collector-mails/' + data.reservationId);
  assert.equal(reservation.fields.status.stringValue, 'manual_review');
  assert.equal(reservation.fields.quotaState.stringValue, 'released');
  assert.ok(reservation.fields.reviewReasons.arrayValue.values[0].stringValue.includes('manuelle Prüfung'));
  const response = await fetch(api + root + '/tasks/mail-' + data.reservationId);
  assert.equal(response.status, 404);
}

/** Prüft den kompletten echten Hauptweg bei simuliertem Gmail und KI. */
async function check(key, body, expected, receipt = '2026-12-08T12:00:00Z') {
  const execution = await send(key, body, receipt);
  const run = execution.result.runData;
  const data = run['Ticketdaten prüfen']?.[0]?.data.main[0][0].json;
  assert.ok(data, JSON.stringify(execution.result.error));
  assert.equal(execution.status, expected === 'review' ? 'error' : 'success', JSON.stringify(execution.result.error));
  if (expected === 'review') await checkReview(data, run);
  else await checkStored(data, expected);
  results.push({ key, executionId: execution.id, status: execution.status,
    decision: data.deadlineReview.status, dueDate: data.ticket.deadline,
    receivedDate: data.deadlineReview.receivedDate, last: execution.result.lastNodeExecuted });
}

/** Führt fachliche Fälle aus und prüft das gemeinsame Kontingent. */
async function main() {
  assert.equal(db.prepare('select count(*) as count from credentials_entity').get().count, 0);
  const reset = await fetch('http://host.docker.internal:8793/emulator/v1/projects/demo-feedback14-main/databases/(default)/documents', { method: 'DELETE' });
  assert.equal(reset.status, 200);
  await successCases();
  await reviewCases();
  const counters = await (await fetch(api + root + '/issue-collector-daily-limits')).json();
  assert.equal(counters.documents[0].fields.reservedCount.integerValue, '0');
  assert.equal(counters.documents[0].fields.completedCount.integerValue, '6');
  fs.writeFileSync('/tmp/feedback14_stored_tickets.json', JSON.stringify(tickets, null, 2));
  console.log(JSON.stringify({ passed: true, credentials: 0, reserved: 0, completed: 6, results }, null, 2));
}

/** Prüft relative und ersetzte Fristen bis zum tatsächlich gespeicherten Datum. */
async function successCases() {
  await check('tomorrow', 'Bitte morgen liefern.', '2026-12-09');
  await check('two-days', 'Bitte in zwei Tagen liefern.', '2026-12-10');
  await check('new-year', 'Bitte morgen liefern.', '2027-01-02', '2026-12-31T23:30:00Z');
  await check('start-finish', 'Morgen beginnen, in zwei Tagen fertig.', '2026-12-10');
  await check('replacement', 'Lieferung morgen, neuer Liefertermin in zwei Tagen.', '2026-12-10');
  await check('no-date', 'Keine Frist.', null);
}

/** Prüft fachliche Konflikte ohne neues Ticket oder verlorenen Tagesplatz. */
async function reviewCases() {
  await check('conflict', 'Lieferung morgen, Lieferung in zwei Tagen.', 'review');
  await check('invalid-date', 'Bitte bis 31.02.2026 liefern.', 'review');
  await check('missing-receipt', 'Bitte morgen liefern.', 'review', null);
  await check('unsupported', 'Bitte in zwei Werktagen liefern.', 'review');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
