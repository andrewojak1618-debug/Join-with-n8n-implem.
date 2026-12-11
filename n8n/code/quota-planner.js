/**
 * Builds a version-guarded update without replacing unrelated fields.
 * @param {{name: string, updateTime: string}} document Versioniertes Dokument.
 * @param {Object} fields Zu aktualisierende REST-Felder.
 * @returns {Object} Schreiboperation mit Feldmaske und Versionsvorbedingung.
 */
function patch(document, fields) {
  if (!document?.name || !document.updateTime) throw new Error('Missing document version');
  return { update: { name: document.name, fields }, updateMask: { fieldPaths: Object.keys(fields) },
    currentDocument: { updateTime: document.updateTime } };
}


/**
 * Reads a stored string field.
 * @param {Object|null} document REST-Dokument mit optionalen Feldern.
 * @param {string} key Name des auszulesenden Feldes.
 * @returns {string|undefined} Gespeicherter Stringwert, falls vorhanden.
 */
function value(document, key) {
  return document?.fields?.[key]?.stringValue;
}


/**
 * Encodes a string for Firestore REST.
 * @param {string} value Zu kodierender Text.
 * @returns {{stringValue: string}} REST-Stringfeld.
 */
function string(value) {
  return { stringValue: value };
}


/**
 * Validates the exact counter, preserving other reservations.
 * @param {Object|null} counter Tageszähler im REST-Format.
 * @returns {{reserved: number, completed: number}} Validierte Zählerstände; ungültige Daten lösen einen Fehler aus.
 */
function counts(counter) {
  const reserved = Number(counter?.fields?.reservedCount?.integerValue);
  const completed = Number(counter?.fields?.completedCount?.integerValue);
  const limit = Number(counter?.fields?.dailyLimit?.integerValue);
  if (!Number.isSafeInteger(reserved) || !Number.isSafeInteger(completed)
    || reserved < 0 || completed < 0 || limit !== 10 || reserved + completed > 10) {
    throw new Error('Invalid quota; manual inspection required');
  }
  return { reserved, completed };
}


/**
 * Checks explicit snapshot coverage instead of treating errors as absence.
 * @param {Object} context Kontext mit den erwarteten Dokumentnamen.
 * @param {Object[]} rows Ergebnisse des Dokumentabrufs mit found oder missing.
 * @returns {Object} Vollständig zugeordnete Dokumente; fehlende Dokumente sind null.
 */
function snapshot(context, rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid snapshot response');
  const result = {};
  for (const [key, name] of Object.entries(context.names)) {
    const matches = rows.filter(row => row.found?.name === name || row.missing === name);
    if (matches.length !== 1) throw new Error('Incomplete snapshot: ' + key);
    result[key] = matches[0].found || null;
  }
  if (!result.mail) throw new Error('Reservation not found');
  return result;
}


/**
 * Returns persisted context after reconciliation.
 * @param {Object} context Aktueller Bearbeitungskontext.
 * @param {Object} mail Persistiertes Reservierungsdokument.
 * @param {string} state Ergebnis dieser Bearbeitung.
 * @returns {Object} Abgeglichener Kontext ohne weitere Schreiboperationen.
 */
function outcome(context, mail, state) {
  return { ...context, writes: [], disposition: state,
    data: { ...context.data, reservation: mail,
      quota: { date: context.date, state: value(mail, 'quotaState'), counterName: context.names.counter } } };
}


/**
 * Accepts an already completed commit only when all identity fields agree.
 * @param {Object} context Kontext mit erwarteter Ticketidentität.
 * @param {Object} documents Abgerufene Reservierung und Ticket.
 * @returns {boolean} Ob ein konsistenter Abschluss bereits vorliegt.
 */
function completed(context, documents) {
  const { mail, ticket } = documents;
  if (!ticket && value(mail, 'status') !== 'completed') return false;
  if (!ticket || value(mail, 'status') !== 'completed' || value(mail, 'quotaState') !== 'completed'
    || value(mail, 'taskId') !== 'mail-' + context.id) throw new Error('Inconsistent ticket/reservation');
  return true;
}


/**
 * Requires the original owner and date before any quota mutation.
 * @param {Object} context Erwarteter Besitzer und Quota-Tag.
 * @param {Object} mail Persistierte Reservierung.
 * @returns {void} Wirft einen Fehler bei abweichendem Besitzer oder Tag.
 */
function checkOwner(context, mail) {
  if (value(mail, 'executionId') !== context.owner) throw new Error('Reservation owner changed');
  const date = value(mail, 'quotaDate');
  if (date && date !== context.date) throw new Error('Wrong quota date');
}


/**
 * Atomically creates a missing counter, guarded by reservation and ticket state.
 * @param {Object} context Kontext mit Zähler- und Ticketnamen.
 * @param {Object} mail Versionierte Reservierung.
 * @returns {Object[]} Atomare Prüf- und Schreiboperationen für einen neuen Tageszähler.
 */
function initialize(context, mail) {
  const fields = { dailyLimit: { integerValue: '10' }, reservedCount: { integerValue: '0' },
    completedCount: { integerValue: '0' } };
  return [ { verify: mail.name, currentDocument: { updateTime: mail.updateTime } },
    { verify: context.names.ticket, currentDocument: { exists: false } },
    { update: { name: context.names.counter, fields }, currentDocument: { exists: false } } ];
}


/**
 * Reserves exactly one slot or persists the limit result once.
 * @param {Object} context Bearbeitungskontext für die Reservierung.
 * @param {Object} documents Reservierung und optionaler Tageszähler.
 * @returns {Object} Schreibplan oder bereits persistiertes Ergebnis.
 */
function reserve(context, documents) {
  const { mail, counter } = documents;
  if (value(mail, 'quotaState') === 'reserved') {
    if (value(mail, 'status') !== 'processing' || counts(counter).reserved < 1) throw new Error('Inconsistent reserved slot');
    return outcome(context, mail, 'reserved');
  }
  if (value(mail, 'status') === 'limit_reached') return outcome(context, mail, 'limit');
  if (value(mail, 'status') !== 'processing' || value(mail, 'quotaState')) throw new Error('Reservation closed');
  if (!counter) return { ...context, writes: initialize(context, mail) };
  return reserveWrites(context, mail, counter);
}


/**
 * Updates either the slot count or a durable limit outcome.
 * @param {Object} context Kontext mit Tagesdatum.
 * @param {Object} mail Versionierte Reservierung.
 * @param {Object} counter Versionierter Tageszähler.
 * @returns {Object} Schreibplan für genau einen Platz oder das erreichte Limit.
 */
function reserveWrites(context, mail, counter) {
  const { reserved, completed } = counts(counter);
  const fields = reserved + completed === 10
    ? { status: string('limit_reached'), limitDate: string(context.date), limitReplyStatus: string('pending') }
    : { quotaState: string('reserved'), quotaDate: string(context.date) };
  const writes = [patch(mail, fields)];
  if (reserved + completed < 10) writes.push(patch(counter, { reservedCount: { integerValue: String(reserved + 1) } }));
  else writes.push({ verify: counter.name, currentDocument: { updateTime: counter.updateTime } });
  return { ...context, writes };
}


/**
 * Erhält begrenzte fachliche Prüfgründe bei der gezielten Platzfreigabe.
 * @param {Object} context Bearbeitungskontext mit optionalen Validierungsfehlern.
 * @returns {Object} Begrenzte Prüffelder im REST-Format oder ein leeres Objekt.
 */
// Die Nachbearbeitung bleibt auch nach dem Ende des n8n-Laufs nachvollziehbar.
function reviewFields(context) {
  const errors = context.data.validation?.errors;
  if (!Array.isArray(errors) || !errors.length) return {};
  const values = errors.filter(error => typeof error === 'string').slice(0, 10)
    .map(error => string(error.slice(0, 300)));
  return { reviewReasons: { arrayValue: { values } } };
}


/**
 * Fences a failed owner even when it never obtained a daily slot.
 * @param {Object} context Kontext des ursprünglichen Bearbeiters.
 * @param {Object} documents Reservierung und optionaler Zähler.
 * @returns {Object} Schreibplan zur Freigabe oder persistiertes Endergebnis.
 */
function release(context, documents) {
  const { mail, counter } = documents;
  if (value(mail, 'quotaState') === 'released') return outcome(context, mail, 'released');
  if (value(mail, 'status') === 'limit_reached') return outcome(context, mail, 'limit');
  if (value(mail, 'status') !== 'processing') throw new Error('Unexpected reservation status');
  const writes = [patch(mail, { status: string('manual_review'), quotaState: string('released'), ...reviewFields(context) }),
    { verify: context.names.ticket, currentDocument: { exists: false } }];
  if (value(mail, 'quotaState') === 'reserved') {
    const { reserved } = counts(counter);
    if (reserved < 1) throw new Error('No reserved slot to release');
    writes.push(patch(counter, { reservedCount: { integerValue: String(reserved - 1) } }));
  } else if (value(mail, 'quotaState')) throw new Error('Unknown quota state');
  return { ...context, writes };
}


/**
 * Commits the validated ticket with quota and reservation in one operation.
 * @param {Object} context Validierter Kontext mit Ticketfeldern und Abschlusszeit.
 * @param {Object} documents Versionierte Reservierung und Tageszähler.
 * @returns {Object} Atomarer Schreibplan für Ticket, Zähler und Reservierung.
 */
function complete(context, documents) {
  const { mail, counter } = documents;
  if (value(mail, 'status') !== 'processing' || value(mail, 'quotaState') !== 'reserved') throw new Error('Reservation fenced');
  const { reserved, completed } = counts(counter);
  if (reserved < 1 || !context.ticketFields || context.data.validation?.valid !== true) throw new Error('Invalid completion');
  const ticket = { update: { name: context.names.ticket, fields: context.ticketFields }, currentDocument: { exists: false } };
  const quota = patch(counter, { reservedCount: { integerValue: String(reserved - 1) },
    completedCount: { integerValue: String(completed + 1) } });
  const reservation = patch(mail, { status: string('completed'), quotaState: string('completed'),
    taskId: string('mail-' + context.id), completedAt: { timestampValue: context.now } });
  return { ...context, writes: [ticket, quota, reservation] };
}


/**
 * Plans one bounded compare-and-swap attempt from authoritative documents.
 * @param {Object} context Aktion und Versuchszähler des Schreibkontexts.
 * @param {Object[]} rows Autoritative Dokumentantworten.
 * @returns {Object} Begrenzter Schreibversuch oder abgeglichenes Ergebnis.
 */
function plan(context, rows) {
  const documents = snapshot(context, rows);
  checkOwner(context, documents.mail);
  if (completed(context, documents)) return outcome(context, documents.mail, 'completed');
  const operation = { reserve, complete, release, 'start-ai': startAi }[context.action];
  if (!operation) throw new Error('Unsupported quota action');
  const result = operation(context, documents);
  if (result.writes.length && context.attempt >= 8) throw new Error('Quota unresolved; recover after connectivity returns');
  return result;
}


/**
 * Validates the persisted count before incrementing it.
 * @param {Object} mail Versioned reservation with an integer counter.
 * @returns {number} Safe non-negative attempt count.
 */
// Reject malformed counters instead of silently resetting them.
function attemptCount(mail) {
  const raw = mail.fields?.aiAttemptCount?.integerValue;
  const count = Number(raw);
  if (!/^\d+$/.test(String(raw)) || !Number.isSafeInteger(count) || count >= Number.MAX_SAFE_INTEGER) {
    throw new Error('Invalid AI attempt count');
  }
  return count;
}


/**
 * Records one durable AI start intent per execution before invoking the model.
 * @param {Object} context Operation with a stable execution attempt identifier.
 * @param {Object} documents Authoritative reservation and daily counter.
 * @returns {Object} Version-guarded update or reconciled start result.
 */
// Re-reading after a lost commit response must not count the same start twice.
function startAi(context, documents) {
  const { mail, counter } = documents;
  if (!/^\d+$/.test(context.aiAttemptId || '')) throw new Error('Invalid AI attempt identity');
  if (value(mail, 'status') !== 'processing' || value(mail, 'quotaState') !== 'reserved'
    || value(mail, 'confirmationStatus') !== 'sent' || counts(counter).reserved < 1) throw new Error('AI start fenced');
  const count = attemptCount(mail);
  if (value(mail, 'aiAttemptExecutionId') === context.aiAttemptId) {
    if (count < 1) throw new Error('Inconsistent AI start');
    return outcome(context, mail, 'ai-started');
  }
  const fields = { aiAttemptCount: { integerValue: String(count + 1) },
    aiAttemptExecutionId: string(context.aiAttemptId), aiStartedAt: { timestampValue: context.now } };
  return { ...context, writes: [patch(mail, fields),
    { verify: counter.name, currentDocument: { updateTime: counter.updateTime } }] };
}


return $input.all().map((item, index) => {
  const context = $('Kontingent-Kontext').itemMatching(index).json;
  const response = item.json;
  if (response.statusCode !== 200) throw new Error('Quota snapshot failed');
  return { json: plan(context, response.body), pairedItem: { item: index } };
});
