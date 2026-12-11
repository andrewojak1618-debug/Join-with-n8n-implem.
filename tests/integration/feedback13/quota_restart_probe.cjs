const fs = require('node:fs');
const context = JSON.parse(Buffer.from(process.argv[2], 'base64url').toString());
if (!context.root.startsWith('projects/demo-feedback13-')) throw new Error('Only isolated test projects allowed');
const planner = fs.readFileSync(__dirname + '/../../../n8n/code/quota-planner.js', 'utf8');
const plan = new Function('$input', '$', planner);


/** Reads persisted state in a new process and releases only this reservation. */
async function recover() {
  for (let attempt = 0; attempt <= 8; attempt++) {
    const snapshot = await request(':batchGet', { documents: Object.values(context.names) });
    const result = plan({ all: () => [{ json: snapshot }] }, () => ({ itemMatching: () => ({ json: { ...context, attempt, action: 'release' } }) }))[0].json;
    if (!result.writes.length) return console.log(result.disposition);
    const response = await request(':commit', { writes: result.writes });
    if (![200, 400, 409, 412].includes(response.statusCode)) throw new Error('Unexpected test response');
  }
  throw new Error('Recovery exhausted');
}


/** Talks exclusively to the loopback emulator. */
async function request(suffix, body) {
  const response = await fetch('http://127.0.0.1:8793/v1/' + context.root + suffix, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { statusCode: response.status, body: await response.json() };
}


recover().catch(error => { console.error(error.message); process.exitCode = 1; });
