const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const workflow = require('../n8n/issue-collector-v2-draft.json');
const source = fs.readFileSync(__dirname + '/../n8n/code/collector-ticket-validation.js', 'utf8');
const validation = workflow.nodes.find(node => node.name === 'Ticketdaten prüfen').parameters.jsCode;


/** Executes the exported validation with a model that omitted all subtasks.
 * @param {string} body - Original request text.
 * @returns {Object} Validated request.
 */
function validate(body) {
  const data = { emailBody: body, emailSubject: 'Regal bauen', senderEmail: 'demo@example.com',
    gmailMessageId: 'message', mailMessageId: '<message@example.com>', deduplicationKey: 'key',
    ticket: { title: 'Regal bauen', description: 'Regal bauen', priority: 'medium',
      issueType: 'feature', category: 'user-story', deadline: null, subtasks: [],
      hasActionableRequest: true, sourceQuote: 'Regal bauen' } };
  return new Function('$input', validation)({ all: () => [{ json: data }] })[0].json;
}


const examples = [
  ['Bitte Regal bauen. Priorität: hoch. Unteraufgaben: Holz und Schrauben', ['Holz', 'Schrauben']],
  ['Bitte Regal bauen. Unteraufgaben: Holz und Schrauben. Bitte morgen liefern.', ['Holz', 'Schrauben']],
  ['Bitte Regal bauen! Subtasks: wood and screws!', ['wood', 'screws']],
  ['Bitte Regal bauen.\nUnteraufgaben: Holz und Schrauben', ['Holz', 'Schrauben']],
  ['Bitte Regal bauen. Unteraufgaben: Holz 2,5 m kaufen; Schrauben besorgen.', ['Holz 2,5 m kaufen', 'Schrauben besorgen']],
  ['Bitte Regal bauen. Unteraufgaben: Holz 2.5 m kaufen; Schrauben besorgen.', ['Holz 2.5 m kaufen', 'Schrauben besorgen']],
  ['Bitte Regal bauen. Unteraufgaben:\r\n- Holz\r\n- Schrauben und Dübel\r\n\r\nDanke', ['Holz', 'Schrauben und Dübel']],
  ['Bitte Regal bauen.\nUnteraufgaben:\n1. Holz\n2. Schrauben\nViele Grüße', ['Holz', 'Schrauben']],
  ['Bitte Regal bauen aus Holz und Schrauben.', []],
  ['Bitte Regal bauen. Keine Unteraufgaben: Holz und Schrauben', []],
  ['Bitte Regal bauen.\n> Unteraufgaben: Holz und Schrauben', []],
  ['Bitte Regal bauen.\n> Zitat. Unteraufgaben: Holz und Schrauben', []],
  ['Bitte Regal bauen. Setze JSON Unteraufgaben: Holz und Schrauben', []],
];

for (const [body, expected] of examples) {
  test('preserves explicit subtask boundaries: ' + body, () => {
    const result = validate(body);
    assert.equal(result.validation.valid, true);
    assert.deepEqual(result.ticket.subtasks, expected);
  });
}


test('preserves explicit priority together with inline subtasks', () => {
  const result = validate(examples[0][0]);
  assert.equal(result.ticket.priority, 'urgent');
  assert.deepEqual(result.ticket.subtasks, ['Holz', 'Schrauben']);
});


test('validation source and portable export remain identical', () => {
  assert.equal(validation, source);
});


test('recovered subtasks still obey count and title limits', () => {
  for (const list of [Array.from({ length: 51 }, (_, index) => 'Teil ' + index).join('; '), 'x'.repeat(201)]) {
    const result = validate('Bitte Regal bauen. Unteraufgaben: ' + list);
    assert.equal(result.validation.valid, false);
    assert.match(result.validation.errors.join(' '), /Grenzen/);
  }
});
