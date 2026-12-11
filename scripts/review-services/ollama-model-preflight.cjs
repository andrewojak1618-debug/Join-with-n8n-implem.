// Run through: Get-Content <this file> -Raw | docker exec -i n8n node -
// Read-only workflow inspection; one local synthetic model request, no mail or Firestore writes.
const { DatabaseSync } = require('node:sqlite');
const OLLAMA_BASE = 'http://host.docker.internal:11434';
const MODEL_LIST_TIMEOUT_MS = 15000;
const GENERATION_TIMEOUT_MS = 180000;


const COLLECTOR_ID = 'JoinCollectorV2Draft';
const LEGACY_ID = 'iYkvPWWluNJv2Vid';

/** Reads V2 configuration without activating workflows.
 * @returns {string} Validated fixed model name.
 */
function readConfiguredModel() {
  const db = new DatabaseSync('/home/node/.n8n/database.sqlite', { readOnly: true });
  try {
    // Reject an accidentally resumed legacy collector before model access.
    const legacy = db.prepare('SELECT active, activeVersionId FROM workflow_entity WHERE id=?').get(LEGACY_ID);
    if (!legacy || legacy.active || legacy.activeVersionId) throw new Error('Legacy collector must remain paused');
    return selectConfiguredModel(db);
  } finally {
    db.close();
  }
}

/** Selects published V2 configuration or the explicitly paused V2 draft.
 * @param {DatabaseSync} db - Read-only workflow database.
 * @returns {string} Validated model name.
 */
function selectConfiguredModel(db) {
  // Active workflows must be checked against their published configuration.
  const workflow = db.prepare('SELECT active, activeVersionId, nodes, settings FROM workflow_entity WHERE id=?').get(COLLECTOR_ID);
  if (!workflow) throw new Error('Configured V2 collector is missing');
  if (workflow.active && !workflow.activeVersionId) throw new Error('Active V2 collector has no published version');
  const effective = workflow.activeVersionId
    ? db.prepare('SELECT nodes FROM workflow_history WHERE versionId=?').get(workflow.activeVersionId) : workflow;
  if (!effective) throw new Error('Published V2 version is missing');
  const nodes = JSON.parse(effective.nodes);
  verifyHelpers(db, nodes, JSON.parse(workflow.settings || '{}'));
  return selectModel(nodes);
}

/** Verifies quota references and the published error handler.
 * @param {DatabaseSync} db - Read-only database.
 * @param {Array} nodes - Effective collector nodes.
 * @param {object} settings - Effective collector settings.
 * @returns {void} Throws on missing or unpublished helpers.
 */
function verifyHelpers(db, nodes, settings) {
  // Inspect references only; never execute quota or error workflows.
  const calls = nodes.filter(node => node.type === 'n8n-nodes-base.executeWorkflow');
  if (!calls.length || !settings.errorWorkflow) throw new Error('V2 helper references are missing');
  const ids = [...calls.map(node => node.parameters.workflowId?.value), settings.errorWorkflow];
  for (const id of new Set(ids)) {
    if (!id || id.startsWith('=')) throw new Error('V2 helper reference must be a fixed ID');
    const helper = db.prepare('SELECT active, activeVersionId FROM workflow_entity WHERE id=?').get(id);
    if (!helper?.active || !helper.activeVersionId) throw new Error('V2 helper is not published: ' + id);
  }
}

/** Requires one fixed model in the effective configuration.
 * @param {Array} nodes - Effective collector nodes.
 * @returns {string} Validated model name.
 */
function selectModel(nodes) {
  // Avoid silently choosing an ambiguous or expression-based model.
  const models = nodes.filter(node => node.type === '@n8n/n8n-nodes-langchain.lmChatOllama');
  const model = models[0]?.parameters?.model;
  if (models.length !== 1 || typeof model !== 'string' || !model.trim() || model.startsWith('=')) {
    throw new Error('V2 model must be one non-empty fixed name');
  }
  return model;
}

/** Checks that Ollama has the configured V2 model installed.
 * @param {string} model - Configured V2 model name.
 * @returns {Promise<void>} Resolves only when the model is available.
 */
async function verifyInstalledModel(model) {
  const response = await fetch(OLLAMA_BASE + '/api/tags', { signal: AbortSignal.timeout(MODEL_LIST_TIMEOUT_MS) });
  if (!response.ok) throw new Error('Model list HTTP ' + response.status);
  const tags = await response.json();
  if (!tags.models?.some(item => item.name === model)) throw new Error('Configured V2 model is not installed');
}


/** Sends a bounded synthetic generation request.
 * @param {string} model - Configured V2 model name.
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
 * @returns {Promise<object>} Completed generation metadata.
 */
async function verifyGeneration(response) {
  const body = await response.json();
  if (!response.ok || body.error || !body.done || !body.message?.content?.trim()) {
    throw new Error('Model generation failed (HTTP ' + response.status + ')');
  }
  return body;
}


/** Runs the configured V2 model readiness checks and reports metadata only.
 * @returns {Promise<void>} Resolves when the model is ready.
 */
async function main() {
  const model = readConfiguredModel();
  await verifyInstalledModel(model);
  const started = Date.now();
  const response = await requestGeneration(model);
  const result = await verifyGeneration(response);
  console.log(JSON.stringify({ check: 'ollama-model-preflight', ok: true, model,
    collectorId: COLLECTOR_ID, legacyPaused: true, mailReadiness: 'not-tested',
    loadDurationMs: result.load_duration / 1e6, status: response.status,
    durationMs: Date.now() - started, checkedAt: new Date().toISOString() }));
}


main().catch(error => {
  console.error(JSON.stringify({ check: 'ollama-model-preflight', ok: false, error: error.message }));
  process.exitCode = 1;
});
