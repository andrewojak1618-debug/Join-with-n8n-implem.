const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const workflow = require('../n8n/collector-error-workflow.json');
const code = fs.readFileSync(path.join(__dirname, '../n8n/code/collector-error-report.js'), 'utf8');

/** Executes the report builder with fixed time and untrusted input.
 * @param {object} event - Synthetic Error Trigger payload.
 * @returns {object[]} Sanitized output.
 */
function build(event) {
  return new Function('$input', '$now', code)({ all: () => [{ json: event }] },
    { toUTC: () => ({ toISO: () => '2026-12-06T12:00:00.000Z' }) });
}


/** Supplies a hostile payload to exercise the strict report boundary.
 * @param {string} node - Failing node name.
 * @returns {object} Synthetic error.
 */
function event(node = 'Basic LLM Chain') {
  return { workflow: { id: 'JoinCollectorV2Draft', name: 'secret-canary' },
    execution: { id: '123', lastNodeExecuted: node, url: 'https://secret-canary.invalid',
      error: { message: 'Bearer secret-canary', stack: 'Original mail secret-canary', httpCode: '503' } },
    from: 'customer@example.com', credentials: { token: 'secret-canary' } };
}


test('operator report contains diagnostics but no raw payload, customer or credentials', () => {
  const output = build(event())[0].json;
  const mime = Buffer.from(output.raw, 'base64url').toString('utf8');
  assert.doesNotMatch(JSON.stringify(output.report) + mime, /secret-canary|customer@example/);
  assert.match(mime, /To: join-demo-andre@proton.me/);
  assert.match(mime, /Ausführung: 123/);
  assert.match(mime, /KI-Verarbeitung fehlgeschlagen/);
  assert.match(mime, /HTTP-Status: 503/);
  assert.match(mime, /2026-12-06T12:00:00.000Z/);
  assert.match(mime, /Auto-Submitted: auto-generated/);
});

test('storage report warns against blind commit repetition', () => {
  assert.match(build(event('Ticket und Tageszähler speichern'))[0].json.report.message, /Commit und Dokumentversionen/);
});

test('self-errors, unrelated workflows and expected business outcomes produce no report', () => {
  assert.deepEqual(build({ ...event(), workflow: { id: 'JoinCollectorV2Errors' } }), []);
  assert.deepEqual(build({ ...event(), workflow: { id: 'unrelated' } }), []);
  assert.deepEqual(build(event('Validierung fehlgeschlagen')), []);
  assert.deepEqual(build({}), []);
});

test('untrusted node names and malformed execution references are replaced', () => {
  const input = event('secret-canary\r\nBcc: other@example.com');
  input.execution.id = 'secret-canary';
  input.execution.error.httpCode = '503 secret-canary';
  const output = build(input)[0].json.report;
  assert.equal(output.node, 'Unbekannter Verarbeitungsschritt');
  assert.equal(output.execution, 'nicht verfügbar');
  assert.equal(output.httpStatus, 'nicht verfügbar');
});

test('export contains exact source and cannot recurse or retry failed report delivery', () => {
  assert.equal(workflow.nodes[1].parameters.jsCode, code);
  assert.equal(workflow.settings.errorWorkflow, undefined);
  assert.equal(workflow.nodes[2].retryOnFail, undefined);
  assert.equal(workflow.nodes[2].onError, undefined);
  assert.equal(workflow.nodes[2].parameters.options.response.response.neverError, false);
  assert.ok(workflow.nodes.every(node => !node.credentials));
});


test('AI terminal failure keeps its exact node and actionable diagnosis without raw errors', () => {
  const output = build(event('KI-Verarbeitung fehlgeschlagen'))[0].json;
  const mime = Buffer.from(output.raw, 'base64url').toString('utf8');
  assert.equal(output.report.node, 'KI-Verarbeitung fehlgeschlagen');
  assert.match(output.report.message, /Modellverfügbarkeit und Ausführung prüfen/);
  assert.match(mime, /Knoten: KI-Verarbeitung fehlgeschlagen/);
  assert.doesNotMatch(mime, /Unbekannter Verarbeitungsschritt|secret-canary|customer@example/);
});
