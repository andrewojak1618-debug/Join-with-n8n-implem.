const OPERATOR_EMAIL = 'join-demo-andre@proton.me';
const SOURCE_WORKFLOW = 'JoinCollectorV2Draft';
const BUSINESS_NODES = new Set(['Validierung fehlgeschlagen']);
const KNOWN_NODES = new Set(['Basic LLM Chain', 'KI-Verarbeitung fehlgeschlagen', 'Ticketdaten prüfen',
  'Ticket und Tageszähler speichern', 'Eingangsbestätigung senden',
  'Bestätigung als versendet speichern', 'Mail reservieren HTTP',
  'Tageszähler lesen', 'Tageszähler anlegen', 'Tagesplatz reservieren',
  'Tageszähler für Abschluss lesen', 'Ticketabschluss vorbereiten',
  'Eingangsmail als erledigt markieren', 'Eingangsmail archivieren']);


/** Limits reports to the configured source and excludes expected business outcomes.
 * @param {object} event - Error Trigger input.
 * @returns {boolean} Whether a technical report is required.
 */
function shouldReport(event) {
  return event.workflow?.id === SOURCE_WORKFLOW
    && !BUSINESS_NODES.has(event.execution?.lastNodeExecuted);
}


/** Selects a useful diagnostic without copying untrusted error text.
 * @param {string} node - Known failing node.
 * @returns {string} Operator guidance.
 */
function diagnosis(node) {
  if (node === 'Basic LLM Chain' || node === 'KI-Verarbeitung fehlgeschlagen') return 'KI-Verarbeitung fehlgeschlagen. Modellverfügbarkeit und Ausführung prüfen.';
  if (node === 'Eingangsbestätigung senden') return 'Mailversand fehlgeschlagen oder unklar. Vor erneutem Versand den Zustellstatus prüfen.';
  if (node === 'Ticket und Tageszähler speichern') return 'Ticket-Speicherung fehlgeschlagen oder unklar. Commit und Dokumentversionen vor Wiederholung prüfen.';
  return 'Technischer Verarbeitungsschritt fehlgeschlagen. Zugeordnete n8n-Ausführung prüfen.';
}


/** Extracts a small allowlisted report instead of forwarding arbitrary payloads.
 * @param {object} event - Error Trigger input.
 * @returns {object} Sanitized report fields.
 */
function reportFields(event) {
  const execution = event.execution || {};
  const node = KNOWN_NODES.has(execution.lastNodeExecuted) ? execution.lastNodeExecuted : 'Unbekannter Verarbeitungsschritt';
  const id = String(execution.id || '');
  const status = Number(execution.error?.httpCode);
  return { workflow: 'Join – Issue Collector V2', node,
    execution: /^\d{1,20}$/.test(id) ? id : 'nicht verfügbar',
    reportedAt: $now.toUTC().toISO(), message: diagnosis(node),
    httpStatus: Number.isInteger(status) && status >= 400 && status <= 599 ? String(status) : 'nicht verfügbar' };
}


/** Builds an automatic operator mail using only sanitized fields.
 * @param {object} report - Allowlisted report.
 * @returns {string} Base64url MIME body.
 */
function reportMime(report) {
  const lines = ['To: ' + OPERATOR_EMAIL, 'Subject: Join - technischer Fehlerbericht',
    'Auto-Submitted: auto-generated', 'X-Auto-Response-Suppress: All',
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', '',
    'Workflow: ' + report.workflow, 'Knoten: ' + report.node,
    'Berichtszeit (UTC): ' + report.reportedAt, 'Ausführung: ' + report.execution,
    'HTTP-Status: ' + report.httpStatus, '', report.message,
    '', 'Dieser Bericht gibt keinen Tagesplatz frei und löst keinen erneuten Versand aus.'];
  return Buffer.from(lines.join('\r\n')).toString('base64url');
}


return $input.all().flatMap((item, index) => {
  if (!shouldReport(item.json)) return [];
  const report = reportFields(item.json);
  return [{ json: { report, raw: reportMime(report) }, pairedItem: { item: index } }];
});
