/**
 * Validates the operation and stable reservation identity.
 * @param {Object} input Operation, Reservierung, Tagesdatum und optionale Ticketfelder.
 * @returns {Object} Validierter Schreibkontext mit Dokumentnamen und Versuchszähler.
 */
function context(input) {
  if (input.names) return { ...input, attempt: input.attempt + 1 };
  const data = input.data;
  const match = data?.reservation?.name?.match(/^(projects\/[^/]+\/databases\/\(default\)\/documents)\/issue-collector-mails\/([a-f0-9]{64})$/);
  const date = data?.quota?.date || data?.limitDate;
  const owner = data?.reservation?.fields?.executionId?.stringValue || data?.reservation?.executionId;
  if (!match || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d+$/.test(owner)) throw new Error('Invalid quota context');
  if (new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date) throw new Error('Invalid quota date');
  return { action: input.action, data, date, owner, id: match[2], attempt: 0,
    now: $now.toUTC().toISO(), ticketFields: input.ticketFields, aiAttemptId: input.aiAttemptId,
    names: { mail: data.reservation.name, counter: match[1] + '/issue-collector-daily-limits/' + date,
      ticket: match[1] + '/tasks/mail-' + match[2] }, root: match[1] };
}


return $input.all().map((item, index) => ({ json: context(item.json), pairedItem: { item: index } }));
