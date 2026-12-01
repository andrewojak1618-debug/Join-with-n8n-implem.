const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const deps = createRequire(path.join(process.env.JOIN_RULES_TEST_MODULES || path.join(__dirname, '../local/firestore'), 'package.json'));
const { initializeTestEnvironment, assertSucceeds, assertFails } = deps('@firebase/rules-unit-testing');
const { doc, setDoc, updateDoc, getDoc, deleteDoc, deleteField, serverTimestamp, Timestamp, writeBatch, setLogLevel } = deps('firebase/firestore');
setLogLevel('silent');
const host = '127.0.0.1', port = 8787, projectId = 'demo-join-feedback09';
const stamp = '2026-12-01T10:00:00.000Z';
let env, serial = 0;
function imported(extra = {}) {
  return { title: 'Imported task', description: 'AI description', dueDate: null, priority: 'medium', category: 'technical-task',
    status: 'triage', assignedTo: [], subtasks: [], createdAt: stamp, updatedAt: stamp, source: 'email', issueType: 'bug',
    creator: { type: 'extern', name: 'Demo Sender', email: 'sender@example.com' }, senderEmail: 'sender@example.com',
    senderName: 'Demo Sender', emailBody: 'Original request', emailSubject: 'Synthetic request', gmailMessageId: 'message-id',
    mailMessageId: '<message@example.com>', deduplicationKey: 'immutable-key', ...extra };
}
async function seed(extra) {
  const id = 'synthetic-' + (++serial);
  await env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), 'tasks', id), imported(extra)));
  return id;
}
function dbFor(kind) {
  if (kind === 'unauthenticated') return env.unauthenticatedContext().firestore();
  return env.authenticatedContext(kind, { email: kind + '@example.com', name: kind, firebase: { sign_in_provider: kind === 'guest' ? 'anonymous' : 'password' } }).firestore();
}
async function edit(kind, patch, extra) {
  const id = await seed(extra), ref = doc(dbFor(kind), 'tasks', id);
  return { id, ref, write: () => updateDoc(ref, { ...patch, updatedAt: serverTimestamp() }) };
}
async function move(kind, id, patch = {}, eventPatch = {}, withEvent = true) {
  const db = dbFor(kind), ref = doc(db, 'tasks', id), old = imported();
  const eventId = '12345678-1234-1234-1234-' + String(serial).padStart(12, '0');
  const batch = writeBatch(db);
  batch.update(ref, { status: 'todo', updatedAt: serverTimestamp(), lastStatusEventId: eventId, ...patch });
  if (withEvent) batch.set(doc(ref, 'statusEvents', eventId), { ticketId: id, eventId, oldStatus: 'triage', newStatus: 'todo', creator: old.creator, createdAt: serverTimestamp(), ...eventPatch });
  return { write: () => batch.commit(), eventId, ref };
}
test('Collector rule write acceptance (isolated Firestore emulator)', async t => {
  const rules = fs.readFileSync(process.env.JOIN_RULES_FILE || path.join(__dirname, '../../firestore.rules'), 'utf8');
  env = await initializeTestEnvironment({ projectId, firestore: { host, port, rules } });
  await env.clearFirestore();
  try {
    for (const kind of ['member', 'guest']) {
      for (const [label, patch] of [
        ['title', {title:'Updated title'}], ['description', {description:'Updated text'}], ['priority', {priority:'urgent'}],
        ['category', {category:'user-story'}], ['deadline', {dueDate:'2026-12-20'}],
        ['assignees', {assignedTo:[{id:'contact-1',name:'Demo Contact'}]}], ['subtasks', {subtasks:[{title:'Verify request',done:true}]}],
        ['all fields', {title:'Edited',description:'Revised',dueDate:'2026-12-20',priority:'low',category:'user-story',assignedTo:[{id:'contact-1',name:'Demo'}],subtasks:[{title:'Check',done:false}]}],
      ]) await t.test(kind+' can edit '+label, async()=> {const x=await edit(kind,patch);await assertSucceeds(x.write());const data=(await getDoc(x.ref)).data();for(const key of ['source','creator','issueType','emailBody','createdAt','deduplicationKey'])assert.deepEqual(data[key],imported()[key]);});
      await t.test(kind+' supports legacy missing issueType',async()=>{const id=await seed();await env.withSecurityRulesDisabled(c=>updateDoc(doc(c.firestore(),'tasks',id),{issueType:deleteField()}));await assertSucceeds(updateDoc(doc(dbFor(kind),'tasks',id),{title:'Legacy',updatedAt:serverTimestamp()}));});
      await t.test(kind+' supports timestamp createdAt',async()=>{const x=await edit(kind,{title:'Timestamp legacy'},{createdAt:Timestamp.fromDate(new Date(stamp))});await assertSucceeds(x.write());});
      for(const field of ['source','issueType','creator','senderEmail','senderName','emailBody','emailSubject','gmailMessageId','mailMessageId','deduplicationKey','createdAt']) {
        await t.test(kind+' cannot alter '+field,async()=>{const x=await edit(kind,{[field]:field==='creator'?{type:'intern',uid:kind}:'forged'});await assertFails(x.write());});
        await t.test(kind+' cannot remove '+field,async()=>{const x=await edit(kind,{[field]:deleteField()});await assertFails(x.write());});
      }
      for(const[label,patch]of[
        ['empty title',{title:''}],['long title',{title:'x'.repeat(121)}],['long description',{description:'x'.repeat(1001)}],['numeric description',{description:1}],
        ['invalid priority',{priority:'admin'}],['invalid category',{category:'admin'}],['invalid deadline type',{dueDate:7}],
        ['unknown field',{isAdmin:true}],['event pointer',{lastStatusEventId:'12345678-1234-1234-1234-123456789012'}],['missing required title',{title:deleteField()}],
        ['assignee scalar',{assignedTo:'demo'}],
        ['assignee oversized',{assignedTo:Array(51).fill({id:'demo',name:'Demo'})}],
        ['subtask scalar',{subtasks:'bad'}],
        ['subtask oversized',{subtasks:Array(51).fill({title:'Check',done:false})}],
      ])await t.test(kind+' rejects '+label,async()=>{const x=await edit(kind,patch);await assertFails(x.write());});
      await t.test(kind+' rejects spoofed update time',async()=>{const id=await seed();await assertFails(updateDoc(doc(dbFor(kind),'tasks',id),{title:'Bad time',updatedAt:Timestamp.fromDate(new Date(stamp))}));});
      await t.test(kind+' cannot remove an existing deadline',async()=>{const x=await edit(kind,{dueDate:null},{dueDate:'2026-12-20'});await assertFails(x.write());});
      await t.test(kind+' preserves null deadline',async()=>{const x=await edit(kind,{title:'Still undated'});await assertSucceeds(x.write());});
      await t.test(kind+' supports maximum lists',async()=>{const x=await edit(kind,{assignedTo:Array.from({length:50},(_,i)=>({id:'c'+i,name:'Demo'})),subtasks:Array(50).fill({title:'Check',done:false})});await assertSucceeds(x.write());});
      await t.test(kind+' documents existing per-entry validation gap',async()=>{const x=await edit(kind,{subtasks:[...Array(49).fill({title:'Check',done:false}),{title:'Bad',done:'yes'}]});await assertSucceeds(x.write());});
      await t.test(kind+' cannot convert imported metadata into manual task',async()=>{const id=await seed({createdAt:Timestamp.fromDate(new Date(stamp))});const data=imported();const remove=Object.fromEntries(['source','issueType','senderEmail','senderName','emailBody','emailSubject','gmailMessageId','mailMessageId','deduplicationKey'].map(k=>[k,deleteField()]));await assertFails(updateDoc(doc(dbFor(kind),'tasks',id),{...remove,title:'Manual disguise',updatedAt:serverTimestamp()}));});
      await t.test(kind+' cannot change unknown stored metadata',async()=>{const x=await edit(kind,{internalMarker:'changed'},{internalMarker:'original'});await assertFails(x.write());});
      await t.test(kind+' can preserve unknown stored metadata',async()=>{const x=await edit(kind,{title:'Keep server metadata'},{internalMarker:'original'});await assertSucceeds(x.write());});
      await t.test(kind+' cannot create an email ticket',async()=>{await assertFails(setDoc(doc(dbFor(kind),'tasks','forged-'+kind),imported()));});
      await t.test(kind+' moves with a paired immutable event',async()=>{const id=await seed(),m=await move(kind,id);await assertSucceeds(m.write());assert.equal((await getDoc(m.ref)).data().status,'todo');await assertFails(updateDoc(doc(m.ref,'statusEvents',m.eventId),{newStatus:'done'}));await assertFails(deleteDoc(doc(m.ref,'statusEvents',m.eventId)));});
      await t.test(kind+' rejects status without event',async()=>{const id=await seed(),m=await move(kind,id,{}, {},false);await assertFails(m.write());});
      await t.test(kind+' rejects status with incorrect event',async()=>{const id=await seed(),m=await move(kind,id,{}, {newStatus:'done'});await assertFails(m.write());});
      await t.test(kind+' rejects event with forged creator',async()=>{const id=await seed(),m=await move(kind,id,{}, {creator:{type:'intern',uid:kind}});await assertFails(m.write());assert.equal((await getDoc(m.ref)).data().status,'triage');});
      await t.test(kind+' rejects orphan status event',async()=>{const id=await seed();await assertFails(setDoc(doc(dbFor(kind),'tasks',id,'statusEvents','12345678-1234-1234-1234-123456789012'),{ticketId:id,eventId:'12345678-1234-1234-1234-123456789012',oldStatus:'triage',newStatus:'todo',creator:imported().creator,createdAt:serverTimestamp()}));});
      await t.test(kind+' cannot reuse a stored event',async()=>{const id=await seed(),m=await move(kind,id);await assertSucceeds(m.write());await assertFails(updateDoc(m.ref,{status:'done',lastStatusEventId:m.eventId,updatedAt:serverTimestamp()}));});
      await t.test(kind+' cannot forge source during a status move',async()=>{const id=await seed(),m=await move(kind,id,{source:'manual'});await assertFails(m.write());});
      for(const collection of ['issue-collector-daily-limits','issue-collector-mails','issue-collector-status-deliveries']) await t.test(kind+' cannot write '+collection,async()=>{await assertFails(setDoc(doc(dbFor(kind),collection,'2026-12-01'),{dailyLimit:100,completedCount:0,reservedCount:0}));});
      await t.test(kind+' rejects status plus title edit',async()=>{const id=await seed(),m=await move(kind,id,{title:'Sneaked edit'});await assertFails(m.write());});
    }
    await t.test('unauthenticated edit denied',async()=>{const x=await edit('unauthenticated',{title:'No login'});await assertFails(x.write());});
    await t.test('manual member creation and edit still work',async()=>{const db=dbFor('member'),ref=doc(db,'tasks','manual');const data={title:'Manual',description:'Text',dueDate:'2026-12-20',priority:'medium',category:'technical-task',status:'triage',assignedTo:[],subtasks:[],creator:{type:'intern',uid:'member',name:'member',email:'member@example.com'},createdAt:serverTimestamp(),updatedAt:serverTimestamp()};await assertSucceeds(setDoc(ref,data));await assertSucceeds(updateDoc(ref,{title:'Manual updated',updatedAt:serverTimestamp()}));await assertFails(updateDoc(ref,{source:'email',updatedAt:serverTimestamp()}));});
  } finally { await env.cleanup(); }
});
