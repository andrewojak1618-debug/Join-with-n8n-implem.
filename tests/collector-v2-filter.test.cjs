const assert = require('node:assert/strict');
const test = require('node:test');
const workflow = require('../n8n/issue-collector-v2-draft.json');
const fixtures = require('./fixtures/collector-v2-filter.json');
const code = workflow.nodes.find(node => node.name === 'Automatische Mails ausfiltern').parameters.jsCode;

/** Executes the actual workflow filter against synthetic mail items.
 * @param {object[]} mails - Synthetic inputs.
 * @returns {object[]} Remaining linked items.
 */
function filter(mails) {
  return new Function('$input', code)({ all: () => mails.map(json => ({ json })) });
}


test('all automatic, service, alias and delivery-report fixtures stop before acknowledgement', () => {
  assert.equal(fixtures.excluded.length, 15);
  for (const mail of fixtures.excluded) assert.deepEqual(filter([mail]), []);
});

test('a human request with Auto-Submitted no survives among excluded mails with correct linkage', () => {
  const human = { ...fixtures.human, headers: { 'Auto-Submitted': 'no' } };
  const result = filter([...fixtures.excluded, human]);
  assert.equal(result.length, 1);
  assert.deepEqual(result[0].json, human);
  assert.deepEqual(result[0].pairedItem, { item: 15 });
});
