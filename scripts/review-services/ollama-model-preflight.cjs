// Run through: Get-Content <this file> -Raw | docker exec -i n8n node -
// Read-only workflow inspection; one local synthetic model request, no mail or Firestore writes.
const { DatabaseSync } = require('node:sqlite');
const OLLAMA_BASE = 'http://host.docker.internal:11434';
const MODEL_LIST_TIMEOUT_MS = 15000;
const GENERATION_TIMEOUT_MS = 180000;


/** Reads the published collector model and always closes the database.
 * @returns {string} Validated fixed model name.
 */
function readPublishedModel() {
  const db = new DatabaseSync('/home/node/.n8n/database.sqlite', { readOnly: true });
  try {
    return selectPublishedModel(db);
  } finally {
    db.close();
  }
}


/** Selects the configured model from the published workflow.
 * @param {DatabaseSync} db - Read-only workflow database.
 * @returns {string} Validated model name.
 */
function selectPublishedModel(db) {
  const workflow = db.prepare('SELECT activeVersionId FROM workflow_entity WHERE id=?').get('iYkvPWWluNJv2Vid');
  if (!workflow?.activeVersionId) throw new Error('Collector has no published version');
  const version = db.prepare('SELECT nodes FROM workflow_history WHERE versionId=?').get(workflow.activeVersionId);
  const node = JSON.parse(version.nodes).find(n => n.name === 'Ollama Chat Model');
  const model = node?.parameters?.model;
  if (typeof model !== 'string' || !model.trim() || model.startsWith('=')) {
    throw new Error('Published model must be a non-empty fixed name');
  }
  return model;
}


/** Checks that Ollama has the published model installed.
 * @param {string} model - Published model name.
 * @returns {Promise<void>} Resolves only when the model is available.
 */
async function verifyInstalledModel(model) {
  const response = await fetch(OLLAMA_BASE + '/api/tags', { signal: AbortSignal.timeout(MODEL_LIST_TIMEOUT_MS) });
  if (!response.ok) throw new Error('Model list HTTP ' + response.status);
  const tags = await response.json();
  if (!tags.models?.some(item => item.name === model)) throw new Error('Published model is not installed');
}


/** Sends a bounded synthetic generation request.
 * @param {string} model - Published model name.
 * @returns {Promise<Response>} Ollama response.
 */
function requestGeneration(model) {
  return fetch(OLLAMA_BASE + '/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, stream: false, think: false,
      messages: [{ role: 'user', content: 'Reply with OK only.' }],
      options: { temperature: 0, num_predict: 8 } }),
    signal: AbortSignal.timeout(GENERATION_TIMEOUT_MS),
  });
}


/** Requires a completed, non-empty model response.
 * @param {Response} response - Generation response.
 * @returns {Promise<void>} Resolves only after successful generation.
 */
async function verifyGeneration(response) {
  const body = await response.json();
  if (!response.ok || body.error || !body.done || !body.message?.content?.trim()) {
    throw new Error('Model generation failed (HTTP ' + response.status + ')');
  }
}


/** Runs the published model readiness checks and reports metadata only.
 * @returns {Promise<void>} Resolves when the model is ready.
 */
async function main() {
  const model = readPublishedModel();
  await verifyInstalledModel(model);
  const started = Date.now();
  const response = await requestGeneration(model);
  await verifyGeneration(response);
  console.log(JSON.stringify({ check: 'ollama-model-preflight', ok: true, model,
    status: response.status, durationMs: Date.now() - started, checkedAt: new Date().toISOString() }));
}


main().catch(error => {
  console.error(JSON.stringify({ check: 'ollama-model-preflight', ok: false, error: error.message }));
  process.exitCode = 1;
});
