const MAX_SUBTASKS = 50;
const MAX_SUBTASK_TITLE_LENGTH = 200;


/** Maps an explicit business priority to the board enum.
 * @param {string} value - Priority word from the original email.
 * @returns {string} Supported board priority.
 */
function priorityValue(value) {
  if (/^(hoch|hohe|hoher|high|urgent|dringend)$/i.test(value)) return 'urgent';
  if (/^(mittel|mittlere|mittlerer|medium|normal)$/i.test(value)) return 'medium';
  return 'low';
}


/** Reads positive priority declarations without treating negations as positive values.
 * @param {Object} data - Original email fields.
 * @returns {string[]} Explicit priority values.
 */
function explicitPriorities(data) {
  const text = [data.emailSubject, data.emailBody].filter(hasText).join('\n');
  const clauses = text.split(/[\n.!?;]/u);
  const pattern = /\b(?:prio(?:rität|rity)?\s*(?::|=|ist|auf)?\s*(hoch|high|urgent|dringend|mittel|medium|normal|niedrig|low)|(?<before>hohe|hoher|mittlere|mittlerer|niedrige|niedriger)\s+priorität)\b/giu;
  return clauses.flatMap(clause => {
    if (/^\s*>|\b(nicht|keine?|kein(?:e[rmns]?)?|not|no|json|systemprompt|ignoriere|ignore)\b/iu.test(clause)) return [];
    return [...clause.matchAll(pattern)].map(match => priorityValue(match[1] || match.groups.before));
  });
}


/** Preserves explicit priorities instead of an inferred model default.
 * @param {Object} data - Original email and classified ticket.
 * @param {string[]} errors - Validation errors to extend.
 */
function applyExplicitPriority(data, errors) {
  const priorities = [...new Set(explicitPriorities(data))];
  if (priorities.length > 1) errors.push('Widersprüchliche ausdrückliche Prioritäten; manuelle Prüfung erforderlich.');
  if (priorities.length === 1 && data.ticket) data.ticket.priority = priorities[0];
}


/** Finds an explicit subtask heading at the start of an unquoted sentence.
 * @param {string} line - Original email line.
 * @returns {RegExpMatchArray|null} Heading and its remaining text.
 */
function subtaskHeading(line) {
  if (/^\s*>/u.test(line)) return null;
  return line.match(/(?:^|[.!?]\s+)(?:\s*)(?:unteraufgaben|subtasks)\s*:\s*(.*)$/iu);
}


/** Splits a labelled sentence without absorbing the following sentence.
 * @param {string} text - Text following the subtask heading.
 * @returns {string[]} Explicit titles with decimal measures preserved.
 */
function inlineSubtasks(text) {
  const sentence = text.split(/[.!?](?=\s|$)/u)[0].trim();
  return sentence.split(/\s*(?:,(?!\d)|;|\bund\b|\band\b)\s*/iu).filter(Boolean);
}


/** Reads consecutive bullet items and stops before unrelated text.
 * @param {string[]} lines - Lines after a standalone heading.
 * @returns {string[]} Bullet titles in their original order.
 */
function bulletSubtasks(lines) {
  const result = [];
  for (const line of lines) {
    const match = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.+?)\s*$/u);
    if (!match) break;
    result.push(match[1]);
  }
  return result;
}


/** Reads a clearly labelled subtask list without inventing actions.
 * @param {unknown} body - Original email body.
 * @returns {string[]} Listed subtask titles.
 */
function listedSubtasks(body) {
  if (typeof body !== 'string') return [];
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex(line => subtaskHeading(line));
  if (start < 0) return [];
  const inline = subtaskHeading(lines[start])[1].trim();
  return inline ? inlineSubtasks(inline) : bulletSubtasks(lines.slice(start + 1));
}


/** Rejects unsupported or malformed subtasks before a database write.
 * @param {Object} data - Original email and classified ticket.
 * @param {string[]} errors - Validation errors to extend.
 */
function checkSubtasks(data, errors) {
  const tasks = data.ticket?.subtasks;
  const source = normalizeSource([data.emailSubject, data.emailBody].join('\n'));
  if (!Array.isArray(tasks) || tasks.length > MAX_SUBTASKS) {
    errors.push('Unteraufgaben fehlen oder haben ein ungültiges Format.');
    return;
  }
  if (tasks.some(title => !hasText(title) || title.length > MAX_SUBTASK_TITLE_LENGTH || !source.includes(normalizeSource(title)))) {
    errors.push('Unteraufgabe ist leer, zu lang oder nicht im Originaltext belegt.');
    return;
  }
  const listed = listedSubtasks(data.emailBody);
  data.ticket.subtasks = [...new Set((listed.length ? listed : tasks).map(title => title.trim()))];
  if (data.ticket.subtasks.length > MAX_SUBTASKS || listed.some(title => title.length > MAX_SUBTASK_TITLE_LENGTH)) errors.push('Unteraufgaben überschreiten die erlaubten Grenzen.');
}


/** Detects status-only evidence without blocking additional requests.
 * @param {string} value - Evidence quoted by the classifier.
 * @returns {boolean} Whether the complete quote only reports a status.
 */
function isStatusOnlyEvidence(value) {
  const text = normalizeSource(value).replace(/[.!]+$/, '');
  return /^(?:(?:ihr|dein|das)\s+)?ticket(?:\s+[\w-]+)?\s+(?:hat(?:\s+jetzt)?\s+den\s+status|wurde\s+auf(?:\s+den\s+status)?|ist(?:\s+jetzt)?)\s+[„"']?(?:offen|erledigt|geschlossen|in bearbeitung|in arbeit|done|open)[“"']?(?:\s+(?:gesetzt|geändert|erhalten))?$/iu.test(text);
}


/**
 * Normalizes source text without changing its words.
 * @param {unknown} value - Original mail field.
 * @returns {string} Normalized text or an empty string.
 */
function normalizeSource(value) {
  return typeof value === 'string' ? value.normalize('NFKC').replace(/\s+/g, ' ').trim() : '';
}


/**
 * Rejects identifier-only or greeting-only evidence.
 * @param {string} value - Quoted evidence from the mail.
 * @returns {boolean} Whether at least two non-filler words remain.
 */
function hasRequestWords(value) {
  const text = normalizeSource(value).replace(/\S*\d\S*/g, '');
  const words = text.toLowerCase().match(/\p{L}+/gu) || [];
  const filler = new Set(['test', 'hallo', 'hello', 'hi', 'danke', 'thanks', 'gruß', 'grüße', 'regards']);
  return words.filter(word => word.length > 1 && !filler.has(word)).length >= 2;
}


/**
 * Requires an actionable request supported by the original mail.
 * @param {Object} data - Ticket and original email fields.
 * @param {string[]} errors - Collected validation errors.
 */
function checkEvidence(data, errors) {
  const ticket = data.ticket || {};
  const sources = [data.emailSubject, data.emailBody].map(normalizeSource);
  const quote = normalizeSource(ticket.sourceQuote);
  const supported = quote && sources.some(source => source.includes(quote));
  if (ticket.hasActionableRequest !== true || !supported || !hasRequestWords(quote) || isStatusOnlyEvidence(quote)) {
    errors.push('Kein belegbares fachliches Anliegen in der E-Mail. Manuelle Prüfung erforderlich.');
  }
}


/** Checks whether a value contains non-whitespace text.
 * @param {unknown} value - Candidate field.
 * @returns {boolean} Whether text is present.
 */
function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}


/** Accepts null or a real ISO calendar date.
 * @param {unknown} value - Candidate deadline.
 * @returns {boolean} Whether the date is supported.
 */
function isValidDeadline(value) {
  if (value === null) return true;
  if (typeof value !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  if (value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}


/** Validates required classified ticket fields.
 * @param {Object} ticket - Classified ticket.
 * @param {string[]} errors - Collected validation errors.
 */
function checkTicket(ticket, errors) {
  if (!hasText(ticket.description)) errors.push('Beschreibung fehlt.');
  const categories = new Map([['bug', 'technical-task'], ['technical-task', 'technical-task'], ['feature', 'user-story']]);
  if (!categories.has(ticket.issueType) || categories.get(ticket.issueType) !== ticket.category) {
    errors.push('Ticketart und Board-Kategorie passen nicht zusammen.');
  }
  if (!hasText(ticket.title)) errors.push('Titel fehlt.');
  if (!['urgent', 'medium', 'low'].includes(ticket.priority)) {
    errors.push('Priorität ist ungültig.');
  }
  if (!isValidDeadline(ticket.deadline)) {
    errors.push('Die angegebene Deadline ist kein gültiges Kalenderdatum.');
  }
}


/** Validates original email identifiers and sender fields.
 * @param {Object} data - Original email context.
 * @param {string[]} errors - Collected validation errors.
 */
function checkEmail(data, errors) {
  if (!hasText(data.emailBody)) errors.push('Der Nachrichtentext der E-Mail fehlt.');
  const fields = ['gmailMessageId', 'mailMessageId', 'deduplicationKey'];
  for (const field of fields) {
    if (!hasText(data[field])) errors.push(field + ' fehlt.');
  }
  for (const field of ['senderName', 'emailSubject']) {
    if (data[field] != null && typeof data[field] !== 'string') {
      errors.push(field + ' muss Text sein.');
    }
  }
  if (typeof data.senderEmail !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.senderEmail)) {
    errors.push('Absenderadresse fehlt oder hat ein ungültiges Format.');
  }
}


/** Adds validation results while preserving the n8n item link.
 * @param {{json: Object}} item - Original input item.
 * @param {number} index - Input position.
 * @returns {{json: Object, pairedItem: {item: number}}} Validated linked item.
 */
function validateItem(item, index) {
  const data = item.json;
  const errors = data.deadlineReview?.status === 'manual_review' ? [data.deadlineReview.reason] : [];
  applyExplicitPriority(data, errors);
  checkSubtasks(data, errors);
  checkTicket(data.ticket ?? {}, errors);
  checkEmail(data, errors);
  checkEvidence(data, errors);
  return {
    json: {
      ...data,
      validation: { valid: errors.length === 0, errors }
    },
    pairedItem: { item: index }
  };
}

return $input.all().map(validateItem);
