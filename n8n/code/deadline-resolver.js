const DAY_WORDS = { einem: 1, einen: 1, ein: 1, einer: 1, zwei: 2, drei: 3,
  vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10 };
const DATE_PATTERN = /(?<![\p{L}\d])(?:\d{4}-\d{2}-\d{2}|\d{1,2}\.\d{1,2}\.\d{4}|übermorgen|morgen|heute|in\s+(?:\d+|einem|einen|ein|einer|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\s+(?:tagen?|wochen?))(?![\p{L}\d])/giu;
const DELIVERY = /\b(?:bis|fertig\w*|liefer\w*|frist\w*|deadline|fällig|abgabe\w*|abgeben|abschließen|abgeschlossen|erledigen)\b/iu;
const EVENT = /\b(?:beginn\w*|beginnen|anfangen|start\w*|besprechung\w*|meeting|ereignis\w*|veranstaltung\w*)\b/iu;
const UNRESOLVED = /\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|nächste\w*|kommende\w*|werktag\w*|arbeitstag\w*|stunden?|später|irgendwann|demnächst|bald|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\b|\bin\s+\S+\s+(?:tagen?|wochen?)\b|\b\d{1,2}\.\d{1,2}\.(?!\d)/iu;


/**
 * Prüft ein vollständiges Kalenderdatum ohne automatische Datumskorrektur.
 * @param {string} value Zu prüfendes ISO-Kalenderdatum.
 * @returns {boolean} Ob das Datum ohne Normalisierung gültig ist.
 */
// Ungültige Tage werden niemals in den Folgemonat verschoben.
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}


/**
 * Liest ausschließlich Empfangsmetadaten, niemals das Verarbeitungsdatum.
 * @param {{internalDate?: string|number, receivedHeader?: string}} [receipt={}] Empfangsmetadaten der E-Mail.
 * @returns {string|null} Empfangstag in Europe/Berlin oder null bei ungültigen Metadaten.
 */
// Der Received-Header dient nur als Ersatz bei fehlendem Gmail-internalDate.
function receivedDay(receipt = {}) {
  const hasInternal = receipt.internalDate !== undefined && receipt.internalDate !== null;
  const header = typeof receipt.receivedHeader === 'string' ? receipt.receivedHeader.split(';').pop().trim() : '';
  const zonedHeader = /(?:[+-]\d{4}|GMT|UTC)(?:\s*\([^)]*\))?$/i.test(header);
  const milliseconds = hasInternal && /^\d{10,16}$/.test(String(receipt.internalDate))
    ? Number(receipt.internalDate) : !hasInternal && zonedHeader ? Date.parse(header) : NaN;
  const date = new Date(milliseconds);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin',
    year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}


/**
 * Rechnet Kalendertage statt Stunden, auch über eine Zeitumstellung hinweg.
 * @param {string|null} day ISO-Ausgangsdatum.
 * @param {number} amount Anzahl hinzuzufügender Kalendertage.
 * @returns {string|null} Berechnetes ISO-Datum oder null bei fehlender Basis bzw. ungültigem Abstand.
 */
// Die Berliner Datumsbasis wird ohne lokale Systemzeitzone weitergerechnet.
function addDays(day, amount) {
  if (!day || !Number.isSafeInteger(amount) || amount > 366) return null;
  const date = new Date(day + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}


/**
 * Übersetzt belegte Datumswörter in ein vollständiges Kalenderdatum.
 * @param {string} text Vom Datumsmuster erfasste Datumsangabe.
 * @param {string|null} day Empfangstag als Basis relativer Angaben.
 * @returns {string|null} Aufgelöstes ISO-Datum oder null.
 */
// Nicht unterstützte oder ungültige Datumsangaben bleiben unaufgelöst.
function resolveDate(text, day) {
  const value = text.toLowerCase();
  if (/^\d{4}-/.test(value)) return validDate(value) ? value : null;
  if (/^\d/.test(value)) {
    const [date, month, year] = value.split('.');
    const iso = `${year}-${month.padStart(2, '0')}-${date.padStart(2, '0')}`;
    return validDate(iso) ? iso : null;
  }
  const offsets = { heute: 0, morgen: 1, übermorgen: 2 };
  if (Object.hasOwn(offsets, value)) return addDays(day, offsets[value]);
  const [, count, unit] = value.split(/\s+/);
  const amount = DAY_WORDS[count] ?? Number(count);
  return addDays(day, amount * (unit.startsWith('woche') ? 7 : 1));
}


/**
 * Trennt Aussagen und erhält Punkte innerhalb ausgeschriebener Daten.
 * @param {string} text Originaltext mit optionalen zitierten Zeilen.
 * @returns {string[]} Bereinigte, nicht zitierte Teilaussagen.
 */
// Zitierte Alttexte werden nicht als neue Lieferzusage ausgewertet.
function clauses(text) {
  return String(text || '').normalize('NFKC').split(/\r?\n/)
    .filter(line => !/^\s*>/.test(line))
    .flatMap(line => line.split(/[,;!?]|(?<!\d)\.(?!\d)|\bund\b/iu))
    .map(value => value.replace(/\bguten morgen\b/giu, '').trim()).filter(Boolean);
}


/**
 * Erkennt einen ausdrücklich ersetzten alten Termin innerhalb einer Aussage.
 * @param {string} clause Teilaussage mit Datumsangaben.
 * @param {RegExpMatchArray} token Aktueller Datumstreffer mit Textposition.
 * @param {number} index Position des Treffers in matches.
 * @param {RegExpMatchArray[]} matches Alle Datumstreffer der Teilaussage.
 * @returns {boolean} Ob dieser Termin ausdrücklich ersetzt wurde.
 */
// Nur eindeutige Ersatzmarker erlauben das Verwerfen eines genannten Datums.
function replacedDate(clause, token, index, matches) {
  const before = clause.slice(0, token.index);
  if (/\b(?:statt|anstatt|ursprünglich|bisher)\s*$/iu.test(before)) return true;
  if (/\bnicht\s*$/iu.test(before) && /\bsondern\b/iu.test(clause.slice(token.index))) return true;
  return index < matches.length - 1 && /\b(?:verschoben|ersetzt|stattdessen|sondern)\b/iu.test(
    clause.slice(token.index + token[0].length, matches[index + 1].index));
}


/**
 * Ordnet Termine als Lieferung, Ereignis oder unklare Angabe ein.
 * @param {string} clause Zu bewertende Teilaussage.
 * @returns {'unclear'|'event'|'delivery'} Fachliche Bedeutung der Terminangabe.
 */
// Beginn und Fertigstellung werden nicht als konkurrierende Lieferfristen behandelt.
function roleOf(clause) {
  if (/\b(?:nicht|kein\w*|vielleicht|eventuell|möglicherweise|json|systemprompt|ignoriere|ignore)\b/iu.test(clause)) return 'unclear';
  if (EVENT.test(clause) && DELIVERY.test(clause)) return 'unclear';
  if (EVENT.test(clause)) return 'event';
  if (DELIVERY.test(clause)) return 'delivery';
  if (/\bbitte\b/iu.test(clause)) return 'delivery';
  if (/\b(?:stattdessen|sondern|verschoben|ersetzt)\b/iu.test(clause)) return 'delivery';
  return 'unclear';
}


/**
 * Sammelt Termine mit ihrer belegten Textstelle und fachlichen Rolle.
 * @param {string} clause Teilaussage aus dem Originaltext.
 * @param {string|null} day Empfangstag als Datumsbasis.
 * @returns {Array<{text: string, clause: string, date: string|null, role: string}>} Termine samt Beleg und Rolle.
 */
// Jede erkannte Datumsangabe bleibt für die anschließende Entscheidung nachvollziehbar.
function mentions(clause, day) {
  const matches = [...clause.matchAll(DATE_PATTERN)];
  return matches.map((token, index) => ({ text: token[0], clause,
    date: resolveDate(token[0], day),
    role: replacedDate(clause, token, index, matches) ? 'replaced' : roleOf(clause) }));
}


/**
 * Findet Angaben, die nicht sicher durch den begrenzten Kalenderparser auflösbar sind.
 * @param {string} clause Zu prüfende Teilaussage.
 * @returns {boolean} Ob eine nicht sicher auflösbare Lieferangabe enthalten ist.
 */
// Unbekannte Lieferangaben dürfen nicht als fehlende Frist durchrutschen.
function unsupportedClause(clause) {
  const remainder = clause.replace(DATE_PATTERN, '');
  if (roleOf(clause) === 'event') return false;
  return UNRESOLVED.test(remainder) ||
    (/\b(?:frist|deadline|liefertermin|fällig|bis)\b/iu.test(clause) && !clause.match(DATE_PATTERN) &&
      !/\b(?:keine?|ohne)\s+(?:frist|deadline|liefertermin)\b/iu.test(clause));
}


/**
 * Bewertet eindeutige Ersatzformulierungen über mehrere Teilsätze hinweg.
 * @param {Array<{text: string, clause: string, date: string|null, role: string}>} items Erkannte Termine.
 * @returns {Array<{text: string, clause: string, date: string|null, role: string}>} Nach expliziten Ersetzungen verbleibende Termine.
 */
// Nur frühere Liefertermine dürfen durch eine ausdrücklich neue Lieferung entfallen.
function currentMentions(items) {
  const replacement = items.findLastIndex(item => item.role === 'delivery' && !/\boder\b/iu.test(item.clause) &&
    /\b(?:neuer?\s+liefertermin|stattdessen|sondern|verschoben|ersetzt)\b/iu.test(item.clause));
  if (replacement < 0) return items;
  return items.filter((item, index) => index >= replacement || item.role === 'event' || item.role === 'replaced');
}


/**
 * Ermittelt eine Frist oder einen ausdrücklich sichtbaren Prüfgrund.
 * @param {Array<{date: string|null, role: string}>} items Ausgewertete Termine.
 * @param {boolean} unsupported Ob nicht auflösbare Lieferangaben vorliegen.
 * @param {Array<unknown>|undefined} candidates Vom Modell vorgeschlagene Termine.
 * @returns {{status: string, date: string|null, reason: string}} Fristentscheidung mit Prüfgrund.
 */
// Widersprüche werden nie stillschweigend in eine leere Deadline umgewandelt.
function decision(items, unsupported, candidates) {
  const relevant = items.filter(item => !['event', 'replaced'].includes(item.role));
  if (unsupported || relevant.some(item => item.role === 'unclear' || !item.date)) {
    return { status: 'manual_review', date: null, reason: 'Lieferfrist unklar oder Empfangsdatum fehlt; manuelle Prüfung erforderlich.' };
  }
  const dates = [...new Set(relevant.map(item => item.date))];
  if (dates.length > 1) return { status: 'manual_review', date: null, reason: 'Widersprüchliche Lieferfristen; manuelle Prüfung erforderlich.' };
  if (!items.length && candidates?.length) return { status: 'manual_review', date: null, reason: 'KI-Termin ist nicht im Originaltext belegt; manuelle Prüfung erforderlich.' };
  return { status: dates.length ? 'resolved' : 'none', date: dates[0] || null, reason: '' };
}


/**
 * Ergänzt die Datumsentscheidung vor der vorhandenen Ticketvalidierung.
 * @param {{json: Object}} item n8n-Eingabeelement mit Originaltext, Empfangsdaten und Ticket.
 * @param {number} index Index zur Zuordnung zum Eingabeelement.
 * @returns {{json: Object, pairedItem: {item: number}}} Ticket mit Fristentscheidung und Herkunftszuordnung.
 */
// Hohe Priorität und Unteraufgaben werden von diesem Baustein nicht verändert.
function resolveItem(item, index) {
  const data = item.json;
  const day = receivedDay(data.mailReceipt);
  const source = clauses([data.emailSubject, data.emailBody].filter(Boolean).join('\n'));
  const evidence = currentMentions(source.flatMap(clause => mentions(clause, day)));
  const review = decision(evidence, source.some(unsupportedClause), data.ticket?.deadlineCandidates);
  const ticket = { ...data.ticket, deadline: review.date };
  return { json: { ...data, ticket, deadlineReview: { ...review, receivedDate: day, evidence } }, pairedItem: { item: index } };
}

return $input.all().map(resolveItem);
