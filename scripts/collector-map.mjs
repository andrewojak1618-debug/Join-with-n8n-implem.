import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const workflow = JSON.parse(readFileSync(new URL('n8n/issue-collector-v2.json', root)));
const positions = new Map(workflow.nodes.map(node => [node.name, node.position]));
const colors = { gmail: '#bb472b', gmailTrigger: '#bb472b', if: '#087862', executeWorkflow: '#663fba',
  stopAndError: '#bb472b', chainLlm: '#663fba', lmChatOllama: '#663fba', outputParserStructured: '#663fba' };

/** Escape displayed node names before inserting them into SVG text. */
function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Keep long German labels inside the node without changing its position. */
function label(name) {
  const lines = [];
  for (const word of name.split(' ')) {
    if (lines.length && lines.at(-1).length + word.length < 17) lines[lines.length - 1] += ' ' + word;
    else lines.push(word);
  }
  return lines.map((line, i) => {
    const fit = line.length > 16 ? ' textLength="130" lengthAdjust="spacingAndGlyphs"' : '';
    return `<text x="74" y="${55 + (i - (lines.length - 1) / 2) * 17}"${fit}>${escapeText(line)}</text>`;
  }).join('');
}

/** Draw a labelled node at the coordinates of the published export. */
function drawNode({ name, position: [x, y], type }) {
  const kind = type.split('.').at(-1);
  const color = colors[kind] || '#3158ca';
  return `<g transform="translate(${x} ${y})"><rect width="148" height="96" rx="14" fill="white" stroke="${color}" stroke-width="2"/>
    <rect x="54" y="7" width="40" height="4" rx="2" fill="${color}"/>${label(name)}</g>`;
}

/** Connect model and parser vertically, workflow steps horizontally. */
function drawEdge(from, edge, branch) {
  const [x, y] = positions.get(from);
  const [tx, ty] = positions.get(edge.node);
  const ai = edge.type !== 'main';
  const mid = (x + 148 + tx) / 2;
  const start = y + 48 + branch * 25;
  const path = ai ? `M${x + 74} ${y} L${tx + 50 + (edge.type === 'ai_outputParser' ? 65 : 0)} ${ty + 99}`
    : `M${x + 148} ${start} C${mid} ${start} ${mid} ${ty + 48} ${tx - 3} ${ty + 48}`;
  return `<path d="${path}" fill="none" stroke="#64748b" stroke-width="2.5" marker-end="url(#arrow)" ${ai ? 'stroke-dasharray="6 4"' : ''}/>`;
}

const edges = Object.entries(workflow.connections).flatMap(([from, outputs]) =>
  Object.values(outputs).flatMap(groups => groups.flatMap((group, i) => group.map(edge => drawEdge(from, edge, i)))));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="5524" height="1296" viewBox="-40 -424 5524 1296" role="img" aria-labelledby="title">
<title id="title">${escapeText(workflow.name)} · ${positions.size} Knoten</title>
<defs><marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path fill="#64748b" d="M0 0 L6 3 L0 6Z"/></marker></defs>
<g font-family="Arial,sans-serif" font-weight="600" font-size="14" text-anchor="middle" fill="#192b4a">
${edges.join('\n')}
${workflow.nodes.map(drawNode).join('\n')}
</g></svg>\n`;
const target = new URL('collector-v2.svg', root);
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== svg) throw Error('Run node scripts/collector-map.mjs');
} else writeFileSync(target, svg);
console.log(positions.size, 'nodes,', edges.length, 'edges');
