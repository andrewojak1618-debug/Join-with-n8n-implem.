const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('./ollama-model-preflight.cjs'), 'utf8');

async function check({ model = 'qwen3:4b-instruct', installed = true, status = 200,
  body = { done: true, message: { content: 'OK' } }, legacyMissing = false, legacyActive = false, missing = false,
  helperActive = true, active = false, published = false, publishedModel = model } = {}) {
  const messages = [], requests = [], process = { exitCode: 0 };
  class DatabaseSync {
    prepare(sql) { return { get: id => {
      const config = selected => ({ nodes: JSON.stringify([
        { type: '@n8n/n8n-nodes-langchain.lmChatOllama', parameters: { model: selected } },
        { type: 'n8n-nodes-base.executeWorkflow', parameters: { workflowId: { value: 'quota' } } },
      ]), settings: JSON.stringify({ errorWorkflow: 'errors' }) });
      if (sql.includes('workflow_history')) {
        assert.equal(sql.includes('settings'), false, 'history has no settings column');
        return { nodes: config(publishedModel).nodes };
      }
      if (id === 'iYkvPWWluNJv2Vid') return legacyMissing ? undefined : { active: legacyActive, activeVersionId: null };
      if (id === 'JoinCollectorV2Draft') return missing ? undefined
        : { ...config(model), active, activeVersionId: published ? 'version' : null };
      return { active: helperActive, activeVersionId: helperActive ? 'helper' : null };
    } }; }
    close() {}
  }
  await vm.runInNewContext(source, {
    require: name => { assert.equal(name, 'node:sqlite'); return { DatabaseSync }; },
    console: { log: x => messages.push(JSON.parse(x)), error: x => messages.push(JSON.parse(x)) },
    process, AbortSignal,
    fetch: async (url, init) => {
      requests.push({ url, init });
      return url.endsWith('/api/tags')
        ? { ok: true, json: async () => ({ models: installed ? [{ name: model }] : [] }) }
        : { ok: status === 200, status, json: async () => body };
    },
  });
  return { messages, requests, exitCode: process.exitCode };
}
test('rejects empty model before network access', async () => {
  const r = await check({ model: '' }); assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 0);
});
test('rejects unavailable model before generation', async () => {
  const r = await check({ installed: false }); assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 1);
});
test('fails closed on original model-required API error', async () => {
  const r = await check({ status: 400, body: { error: 'model is required' } });
  assert.equal(r.exitCode, 1); assert.equal(r.messages[0].ok, false);
});
test('rejects empty response even with HTTP 200', async () => {
  const r = await check({ body: { done: true, message: { content: '' } } }); assert.equal(r.exitCode, 1);
});
test('sends explicit model and requires completed non-empty answer', async () => {
  const r = await check(); assert.equal(r.exitCode, 0); assert.equal(r.messages[0].ok, true);
  assert.equal(JSON.parse(r.requests[1].init.body).model, 'qwen3:4b-instruct');
  assert.ok(r.requests.every(r => r.url.startsWith('http://host.docker.internal:11434/')));
});

test('paused V2 is checked while legacy stays paused', async () => {
  const r = await check(); assert.equal(r.exitCode, 0); assert.equal(r.messages[0].legacyPaused, true);
});
test('active legacy fails before network access', async () => {
  const r = await check({ legacyActive: true }); assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 0);
});
test('missing V2 fails before network access', async () => {
  const r = await check({ missing: true }); assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 0);
});
test('unpublished helper fails before network access', async () => {
  const r = await check({ helperActive: false }); assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 0);
});
test('active V2 without published version fails', async () => {
  const r = await check({ active: true }); assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 0);
});
test('published configuration takes precedence over edited draft', async () => {
  const r = await check({ active: true, published: true, publishedModel: '' });
  assert.equal(r.exitCode, 1); assert.equal(r.requests.length, 0);
});

test('V2 works without a previous installation', async () => {
  const result = await check({ legacyMissing: true, active: true, published: true });
  assert.equal(result.exitCode, 0);
});
