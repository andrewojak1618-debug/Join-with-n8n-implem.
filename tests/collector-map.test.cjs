const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const test = require('node:test');
const root = resolve(__dirname, '..');

test('public diagram matches the V2 export and only the presentation is hosted', () => {
  execFileSync(process.execPath, ['scripts/collector-map.mjs', '--check'], { cwd: root });
  const files = require('../scripts/hosting-files.json');
  assert.ok(files.includes('collector-v2.html') && files.includes('collector-v2.svg'));
  assert.ok(files.every(file => !file.startsWith('n8n/')));
  const html = readFileSync(resolve(root, 'collector-v2.html'), 'utf8');
  assert.match(html, /\/blob\/[a-f0-9]{40}\/n8n\/issue-collector-v2\.json"/);
  assert.ok(html.includes(require('../n8n/issue-collector-v2.json').nodes.length + ' Knoten'));
});
