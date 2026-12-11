const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const workflow = require('../n8n/issue-collector-v2-draft.json');
const node = name => workflow.nodes.find(item => item.name === name);
const { loadBrowserScripts } = require('./helpers/scriptContext');

test('Fristenexport enthält den geprüften Baustein vor der Ticketvalidierung', () => {
  assert.equal(node('Lieferfrist auflösen').parameters.jsCode,
    fs.readFileSync(path.join(__dirname, '../n8n/code/deadline-resolver.js'), 'utf8'));
  assert.equal(workflow.connections['Ticketdaten vorbereiten'].main[0][0].node, 'Lieferfrist auflösen');
  assert.equal(workflow.connections['Lieferfrist auflösen'].main[0][0].node, 'Ticketdaten prüfen');
  const assignments = node('Ticketdaten vorbereiten').parameters.assignments.assignments;
  assert.match(assignments.find(field => field.name === 'mailReceipt').value, /Gmail Trigger.*internalDate/);
  assert.doesNotMatch(assignments.find(field => field.name === 'ticket').value, /dates.length/);
});

test('manuelle Prüfung ist nach Freigabe sichtbar und erklärt den konkreten Fehler', () => {
  assert.equal(workflow.connections['Tagesplatz nach Validierung klären'].main[0][0].node, 'Mail zur manuellen Prüfung markieren');
  assert.equal(workflow.connections['Mail zur manuellen Prüfung markieren'].main[0][0].node, 'Validierung fehlgeschlagen');
  assert.match(node('Validierung fehlgeschlagen').parameters.errorMessage, /validation.errors/);
  assert.match(node('Ticketdaten prüfen').parameters.jsCode, /deadlineReview.*manual_review/);
  assert.equal(workflow.active, false);
});

test('echte Kartenfunktion zeigt ISO-Tage unverändert und null als No deadline', () => {
  const displayed = {};
  const context = loadBrowserScripts(['components/js/core/shared.js', 'components/js/tasks/tasks.js', 'components/js/board/board.js'], {
    document: { getElementById: () => ({}) },
    getBoardPriorityIcon: () => '',
    formatBoardPriority: value => value,
  });
  context.setElementText = (key, value) => { displayed[key] = value; };
  context.fillBoardDetailPriority = () => {};
  context.renderBoardDetailAssignees = () => {};
  for (const [dueDate, expected] of [['2026-12-09', '09/12/2026'], ['2027-01-02', '02/01/2027'], [null, 'No deadline']]) {
    context.fillBoardDetailMetaFields({ dueDate, priority: 'urgent', assignedTo: [] });
    assert.equal(displayed.boardTaskDetailDueDate, expected);
  }
});
