const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../n8n/code/deadline-resolver.js'), 'utf8');

/** Führt den echten Kalenderbaustein mit einer synthetischen Mail aus. */
function resolve(body, instant = '2026-12-08T12:00:00Z', candidates = []) {
  const data = { emailSubject: 'Regal bauen', emailBody: body,
    ticket: { deadlineCandidates: candidates, priority: 'urgent', subtasks: ['Holz', 'Schrauben'] },
    mailReceipt: instant ? { internalDate: String(Date.parse(instant)) } : {} };
  return new Function('$input', source)({ all: () => [{ json: data }] })[0].json;
}

const cases = [
  ['Bitte bis morgen liefern.', '2026-12-09'],
  ['Bitte in zwei Tagen fertigstellen.', '2026-12-10'],
  ['Bitte übermorgen liefern.', '2026-12-10'],
  ['Bitte heute liefern.', '2026-12-08'],
  ['Bitte in 2 Tagen liefern.', '2026-12-10'],
  ['Bitte in einer Woche liefern.', '2026-12-15'],
  ['Bitte morgen beginnen, in zwei Tagen fertig.', '2026-12-10'],
  ['Morgen beginnen und in zwei Tagen fertig.', '2026-12-10'],
  ['Besprechung morgen, Lieferung in zwei Tagen.', '2026-12-10'],
  ['Lieferung morgen, neuer Liefertermin in zwei Tagen.', '2026-12-10'],
  ['Nicht morgen, sondern in zwei Tagen liefern.', '2026-12-10'],
  ['Bitte statt morgen in zwei Tagen liefern.', '2026-12-10'],
  ['Lieferung morgen auf übermorgen verschoben.', '2026-12-10'],
  ['Bitte bis 10.12.2026 liefern.', '2026-12-10'],
  ['Bitte bis 2026-12-10 liefern.', '2026-12-10'],
  ['Bitte Regal liefern.', null],
  ['Bitte Regal bauen. Keine Frist.', null],
  ['Guten Morgen! Bitte Regal bauen.', null],
  ['Besprechung morgen. Bitte Regal bauen.', null],
  ['Bitte Regal bauen.\n> Bitte morgen liefern.', null],
];
for (const [body, expected] of cases) test(body, () => {
  const result = resolve(body);
  assert.equal(result.deadlineReview.status, expected ? 'resolved' : 'none', JSON.stringify(result.deadlineReview));
  assert.equal(result.ticket.deadline, expected);
  assert.equal(result.ticket.priority, 'urgent');
  assert.deepEqual(result.ticket.subtasks, ['Holz', 'Schrauben']);
});

for (const body of ['Lieferung morgen, Lieferung in zwei Tagen.', 'Bitte bis 31.02.2026 liefern.',
  'Bitte nächste Woche liefern.', 'Bitte in zwei Werktagen liefern.', 'Bitte bis Freitag liefern.',
  'Lieferung irgendwann.', 'Morgen beginnen fertig sein.', 'Bitte nicht morgen liefern.',
  'Lieferung Ende Dezember.', 'Lieferung vielleicht morgen.', 'Lieferung morgen oder übermorgen verschoben.']) {
  test('manuelle Prüfung: ' + body, () => assert.equal(resolve(body).deadlineReview.status, 'manual_review'));
}

const boundaries = [
  ['2026-01-31T12:00:00Z', '2026-02-01'], ['2026-12-31T12:00:00Z', '2027-01-01'],
  ['2028-02-28T12:00:00Z', '2028-02-29'], ['2026-12-08T22:59:59Z', '2026-12-09'],
  ['2026-12-08T23:00:00Z', '2026-12-10'], ['2026-07-08T21:59:59Z', '2026-07-09'],
  ['2026-07-08T22:00:00Z', '2026-07-10'], ['2026-03-28T23:30:00Z', '2026-03-30'],
  ['2026-10-24T22:30:00Z', '2026-10-26'],
];
for (const [instant, expected] of boundaries) test('Berliner Empfangstag ' + instant, () => {
  assert.equal(resolve('Bitte morgen liefern.', instant).ticket.deadline, expected);
});

test('fehlender Empfang verhindert relative Frist, aber kein absolutes Datum', () => {
  assert.equal(resolve('Bitte morgen liefern.', null).deadlineReview.status, 'manual_review');
  assert.equal(resolve('Bitte bis 2026-12-10 liefern.', null).ticket.deadline, '2026-12-10');
});

test('KI-Auslassung und falsches KI-Datum ändern die ausdrückliche Frist nicht', () => {
  assert.equal(resolve('Bitte morgen liefern.', undefined, []).ticket.deadline, '2026-12-09');
  assert.equal(resolve('Bitte morgen liefern.', undefined, ['2026-12-20']).ticket.deadline, '2026-12-09');
  assert.equal(resolve('Bitte Regal bauen.', undefined, ['2026-12-20']).deadlineReview.status, 'manual_review');
});

test('Received-Header statt Verarbeitungstag; ungültige Metadaten bleiben unklar', () => {
  const data = { emailBody: 'Bitte morgen liefern.', ticket: {},
    mailReceipt: { receivedHeader: 'from mx.example; Tue, 8 Dec 2026 23:30:00 +0000' } };
  const run = () => new Function('$input', source)({ all: () => [{ json: data }] })[0].json;
  assert.equal(run().ticket.deadline, '2026-12-10');
  data.mailReceipt.internalDate = 'invalid';
  assert.equal(run().deadlineReview.status, 'manual_review');
});
