// Run through: Get-Content <this file> -Raw | docker exec -i n8n node -
// Read-only workflow inspection; one local synthetic model request, no mail or Firestore writes.
const { DatabaseSync } = require('node:sqlite');

async function main() {
  const db = new DatabaseSync('/home/node/.n8n/database.sqlite', { readOnly: true });
  let model;
  try {
    const workflow = db.prepare('SELECT activeVersionId FROM workflow_entity WHERE id=?').get('iYkvPWWluNJv2Vid');
    if (!workflow?.activeVersionId) throw new Error('Collector has no published version');
    const version = db.prepare('SELECT nodes FROM workflow_history WHERE versionId=?').get(workflow.activeVersionId);
    const node = JSON.parse(version.nodes).find(n => n.name === 'Ollama Chat Model');
    model = node?.parameters?.model;
    if (typeof model !== 'string' || !model.trim() || model.startsWith('=')) {
      throw new Error('Published model must be a non-empty fixed name');
    }
  } finally { db.close(); }
  const base = 'http://host.docker.internal:11434';
  const tagsResponse = await fetch(base + '/api/tags', { signal: AbortSignal.timeout(15000) });
  if (!tagsResponse.ok) throw new Error('Model list HTTP ' + tagsResponse.status);
  const tags = await tagsResponse.json();
  if (!tags.models?.some(item => item.name === model)) throw new Error('Published model is not installed');
  const started = Date.now();
  const response = await fetch(base + '/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, stream: false, think: false,
      messages: [{ role: 'user', content: 'Reply with OK only.' }],
      options: { temperature: 0, num_predict: 8 } }),
    signal: AbortSignal.timeout(180000),
  });
  const body = await response.json();
  if (!response.ok || body.error || !body.done || !body.message?.content?.trim()) {
    throw new Error('Model generation failed (HTTP ' + response.status + ')');
  }
  console.log(JSON.stringify({ check: 'ollama-model-preflight', ok: true, model,
    status: response.status, durationMs: Date.now() - started, checkedAt: new Date().toISOString() }));
}
main().catch(error => {
  console.error(JSON.stringify({ check: 'ollama-model-preflight', ok: false, error: error.message }));
  process.exitCode = 1;
});
