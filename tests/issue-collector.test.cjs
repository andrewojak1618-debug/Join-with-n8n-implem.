const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const path = require('node:path');
const workflow = JSON.parse(fs.readFileSync(path.join(__dirname, '../n8n/issue-collector-v2.json')));
const node = name => workflow.nodes.find(item => item.name === name);
const stamp = '2026-11-04T20:00:00.000Z';

/** Runs the actual n8n Code node with isolated linked inputs. */
function runCode(name, input, linked = {}) {
  const lookup = key => ({ itemMatching: index => ({ json: linked[key][index] }) });
  const clock = { toUTC: () => ({ toISO: () => stamp }) };
  return new Function('$input', '$', '$now', node(name).parameters.jsCode)(
    { all: () => input.map(json => ({ json })) }, lookup, clock
  );
}

/** Supplies a valid classified mail without using personal test data. */
function validMail() {
  return { ticket: { hasActionableRequest: true, sourceQuote: 'Login unavailable', title: 'Login blocked', description: 'Login unavailable', issueType: 'bug', category: 'technical-task', priority: 'urgent', subtasks: [], deadline: null },
    gmailMessageId: 'gmail-test', mailMessageId: '<test@example.com>', senderEmail: 'sender@example.com',
    senderName: 'Sender', emailSubject: 'Original subject', emailBody: 'Login unavailable',
    deduplicationKey: 'mail-key', reservationId: 'a'.repeat(64),
    reservation: { name: 'mail-reservation', updateTime: 'mail-version' },
    quota: { state: 'reserved', counterName: 'counter' }, validation: { valid: true, errors: [] } };
}

/** Supplies a versioned daily counter. */
function counter(reserved = 1, completed = 9) {
  return { name: 'counter', updateTime: 'counter-version', fields: {
    reservedCount: { integerValue: String(reserved) }, completedCount: { integerValue: String(completed) },
    dailyLimit: { integerValue: '10' } } };
}

test('valid mail without a deadline passes; invalid calendar dates and enums fail', () => {
  const mail = validMail();
  assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.valid, true);
  mail.ticket.deadline = '2026-02-30';
  mail.ticket.category = 'invented';
  const result = runCode('Ticketdaten prüfen', [mail])[0].json.validation;
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 2);
});

/** Verifies original mail fields and default board values. */
function checkSavedMail(fields, mail) {
  for (const key of ['emailBody', 'emailSubject', 'gmailMessageId', 'senderEmail', 'mailMessageId'])
    assert.equal(fields[key].stringValue, mail[key]);
  assert.equal(fields.description.stringValue, mail.ticket.description + '\n\nDieses Ticket wurde KI-generiert.');
  assert.deepEqual(fields.dueDate, { nullValue: null });
  assert.equal(fields.status.stringValue, 'triage');
  assert.deepEqual(fields.assignedTo.arrayValue.values, []);
}

test('tenth ticket is atomic, deduplicated and preserves original mail fields', () => {
  const mail = validMail();
  const result = runCode('Ticketabschluss vorbereiten', [counter()], { 'Ticketdaten gültig?': [mail] });
  const writes = result[0].json.commit.writes;
  checkSavedMail(writes[0].update.fields, mail);
  assert.equal(writes.length, 3);
  assert.deepEqual(writes[0].currentDocument, { exists: false });
  assert.equal(writes[1].update.fields.completedCount.integerValue, '10');
  assert.equal(writes[1].update.fields.reservedCount.integerValue, '0');
  assert.equal(writes[1].currentDocument.updateTime, 'counter-version');
  assert.equal(writes[2].currentDocument.updateTime, 'mail-version');
});

test('stored description uses the classified request and preserves the original email separately', () => {
  const mail = validMail();
  mail.emailBody = 'Login unavailable. Original wording, details and signature.';
  mail.ticket.description = 'Die Anmeldung ist nicht verfügbar.';
  const output = runCode('Ticketabschluss vorbereiten', [counter()], { 'Ticketdaten gültig?': [mail] });
  const fields = output[0].json.commit.writes[0].update.fields;
  assert.equal(fields.description.stringValue, 'Die Anmeldung ist nicht verfügbar.\n\nDieses Ticket wurde KI-generiert.');
  assert.equal(fields.emailBody.stringValue, mail.emailBody);
  assert.equal(fields.source.stringValue, 'email');
});

test('only a reserved slot reaches the AI start', () => {
  const edges = workflow.connections['Tageskontingent frei?'].main;
  assert.equal(edges[0][0].node, 'KI-Start anfordern');
  assert.equal(edges[1][0].node, 'Tageslimit erreicht speichern');
});

test('no slot or an exhausted counter cannot create another ticket', () => {
  const linked = { 'Ticketdaten gültig?': [validMail()] };
  assert.throws(() => runCode('Ticketabschluss vorbereiten', [counter(0, 10)], linked));
  assert.throws(() => runCode('Ticketabschluss vorbereiten', [counter(1, 10)], linked));
});

test('AI failure releases quota before the technical error', () => {
  assert.equal(workflow.connections['KI-Fehler freigeben'].main[0][0].node, 'Tagesplatz nach KI-Fehler klären');
  assert.equal(workflow.connections['Tagesplatz nach KI-Fehler klären'].main[0][0].node, 'KI-Verarbeitung fehlgeschlagen');
});

test('production intake excludes its own messages and uses the V2 error workflow', () => {
  const query = node('Gmail Trigger').parameters.filters.q;
  assert.doesNotMatch(query, /TEST|andrewojak/i);
  assert.match(query, /-from:jissuecollector@gmail\.com/);
  assert.equal(workflow.settings.errorWorkflow, require('../n8n/collector-error-workflow.json').id);
});

test('invalid incoming fields route to review before the ticket commit', () => {
  const route = node('Ticketdaten gültig?').parameters.conditions.conditions[0].leftValue;
  const evaluate = new Function('$json', 'return ' + route.slice(3, -2));
  for (const patch of [{ ticket: null }, { senderEmail: 'invalid' }, { senderName: {} },
    { emailSubject: [] }, { deduplicationKey: ' ' }, { gmailMessageId: null }, { emailBody: '' }]) {
    const invalid = runCode('Ticketdaten prüfen', [{ ...validMail(), ...patch }])[0].json;
    assert.ok(invalid.validation.errors.length);
    assert.equal(evaluate(invalid), false);
  }
  assert.equal(workflow.connections['Ticketdaten gültig?'].main[1][0].node, 'Validierung freigeben');
});

test('missing optional mail metadata and leap day remain valid', () => {
  const mail = validMail();
  delete mail.senderName;
  delete mail.emailSubject;
  mail.ticket.deadline = '2028-02-29';
  assert.deepEqual(runCode('Ticketdaten prüfen', [mail])[0].json.validation, { valid: true, errors: [] });
});

test('mail tickets use the sender as external creator, with an address fallback', () => {
  for (const senderName of ['  Ada Beispiel  ', undefined, '   ']) {
    const mail = { ...validMail(), senderName };
    mail.ticket.creator = { type: 'intern', name: 'Falscher Name' };
    const [result] = runCode('Ticketabschluss vorbereiten', [counter()], { 'Ticketdaten gültig?': [mail] });
    const fields = result.json.commit.writes[0].update.fields;
    assert.deepEqual(fields.creator.mapValue.fields, {
      type: { stringValue: 'extern' },
      name: { stringValue: senderName?.trim() || mail.senderEmail },
      email: { stringValue: mail.senderEmail }
    });
    assert.deepEqual(fields.assignedTo.arrayValue.values, []);
  }
});

test('IC-08: only human replies reach the reservation path', () => {
  const gate = 'Automatische Mails ausfiltern';
  assert.deepEqual(workflow.connections['Gmail Trigger'].main[0].map(edge => edge.node), [gate]);
  assert.deepEqual(workflow.connections[gate].main[0].map(edge => edge.node), ['Mail eindeutig kennzeichnen']);
  const reply = { subject: 'Re: Abwesenheitsnotiz', headers: { 'In-Reply-To': '<abc>', 'Auto-Submitted': 'Auto-Submitted: no' } };
  const vacation = { headers: { 'auto-submitted': 'Auto-Submitted: auto-replied; owner-email=x' } };
  const bounce = { headers: { 'content-type': 'multipart/report; report-type="delivery-status"' } };
  const nullSender = { headers: { 'return-path': 'Return-Path: <>' } };
  const daemon = { from: { value: [{ address: 'MAILER-DAEMON@example.com' }] } };
  const result = runCode(gate, [vacation, reply, bounce, nullSender, daemon]);
  assert.deepEqual(result, [{ json: reply, pairedItem: { item: 1 } }]);
});

test('IC-08: confirmation marks itself as automatic and the collector filters it', () => {
  const taskId = 'mail-' + 'a'.repeat(64);
  const from = { value: [{ address: 'sender@example.com' }] };
  const reservation = { name: 'reservations/' + 'a'.repeat(64) };
  const [message] = runCode('Eingangsbestätigung vorbereiten', [{ from, reservation }]);
  const mime = Buffer.from(message.json.raw, 'base64url').toString();
  const [headers, body] = mime.split('\r\n\r\n');
  assert.match(headers, /^To: sender@example.com$/m);
  assert.match(body, new RegExp(taskId));
  const mailHeaders = Object.fromEntries(headers.split('\r\n').map(line => line.split(': ')));
  assert.deepEqual(runCode('Automatische Mails ausfiltern', [{ headers: mailHeaders }]), []);
});

test('classification accepts all three supported mappings and rejects missing descriptions', () => {
  for (const [issueType, category] of [['bug', 'technical-task'], ['feature', 'user-story'], ['technical-task', 'technical-task']]) {
    const mail = validMail();
    Object.assign(mail.ticket, { issueType, category });
    assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.valid, true);
  }
  const mail = validMail();
  Object.assign(mail.ticket, { description: ' ', category: 'user-story' });
  assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.errors.length, 2);
});

test('insufficient mail and invented calendar evidence never reach storage', () => {
  const examples = [
    { emailBody: '*DEMO-2026-B*', emailSubject: 'DEMO-2026-B', sourceQuote: 'DEMO-2026-B' },
    { emailBody: 'Hallo, danke!', emailSubject: 'Test', sourceQuote: 'Hallo, danke!' },
    { emailBody: 'TEST-2026-A', emailSubject: 'Test', sourceQuote: 'Kalenderhilfe für relative Lieferfristen' },
    { emailBody: 'Board bleibt leer', emailSubject: 'Board', sourceQuote: 'Nicht vorhandenes Anliegen' },
  ];
  for (const example of examples) {
    const mail = { ...validMail(), ...example };
    mail.ticket = { ...mail.ticket, sourceQuote: example.sourceQuote };
    const checked = runCode('Ticketdaten prüfen', [mail])[0].json;
    assert.equal(checked.validation.valid, false);
    assert.throws(() => runCode('Ticketabschluss vorbereiten', [counter()], { 'Ticketdaten gültig?': [checked] }));
  }
});

test('missing or negative actionable classification fails closed', () => {
  for (const hasActionableRequest of [undefined, false, 'true']) {
    const mail = validMail();
    mail.ticket.hasActionableRequest = hasActionableRequest;
    assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.valid, false);
  }
});

test('short concrete requests and subject evidence remain accepted', () => {
  for (const [emailSubject, emailBody, sourceQuote] of [
    ['Problem', 'Login kaputt', 'Login kaputt'],
    ['Board bleibt leer', 'Bitte prüfen', 'Board bleibt leer'],
    ['Fehler', 'Board\nbleibt leer', 'Board bleibt leer'],
  ]) {
    const mail = { ...validMail(), emailSubject, emailBody };
    mail.ticket.sourceQuote = sourceQuote;
    assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.valid, true);
  }
});

test('invalid data is marked for review after quota release', () => {
  const target = workflow.connections['Tagesplatz nach Validierung klären'].main[0][0].node;
  assert.equal(target, 'Mail zur manuellen Prüfung markieren');
  assert.equal(node(target).parameters.operation, 'addLabels');
});

test('status-only notification cannot become a ticket', () => {
  for (const quote of ['Ihr Ticket hat jetzt den Status „Offen“.', 'Ticket hat den Status „Offen“ erhalten.', 'Dein Ticket ist erledigt.']) {
    const mail = validMail();
    mail.emailBody = quote;
    mail.ticket.sourceQuote = quote;
    assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.valid, false);
  }
});


/** Preserves new work and questions accompanying a status notification. */
test('new request or question remains actionable beside status text', () => {
  for (const quote of ['Warum ist mein Ticket noch offen? Bitte prüfen Sie den Bearbeitungsstand.', 'Bitte ergänzen Sie eine Suchfunktion in der Kontaktübersicht.']) {
    const mail = validMail();
    mail.emailBody = 'Ihr Ticket hat jetzt den Status „Offen“. ' + quote;
    mail.ticket.sourceQuote = quote;
    assert.equal(runCode('Ticketdaten prüfen', [mail])[0].json.validation.valid, true);
  }
});


/** Preserves classification independently of the board category. */
test('ticket commit stores all supported issue types without changing their category', () => {
  for (const [issueType, category] of [['bug', 'technical-task'], ['feature', 'user-story'], ['technical-task', 'technical-task']]) {
    const mail = validMail();
    Object.assign(mail.ticket, { issueType, category });
    const checked = runCode('Ticketdaten prüfen', [mail])[0].json;
    assert.equal(checked.validation.valid, true);
    const [result] = runCode('Ticketabschluss vorbereiten', [counter()], { 'Ticketdaten gültig?': [checked] });
    const fields = result.json.commit.writes[0].update.fields;
    assert.equal(fields.issueType.stringValue, issueType);
    assert.equal(fields.category.stringValue, category);
    checkSavedMail(fields, mail);
  }
});
