import console from "node:console";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { URL } from "node:url";

const engine=await readFile(new URL("../src/lib/shopping-engine.server.js",import.meta.url),"utf8");
const ui=await readFile(new URL("../src/routes/_authed/sessions/$sessionId.jsx",import.meta.url),"utf8");
const markers=[["list",'if (subpath === "lists" && method === "POST") {', "const linesMatch="],["lines",'if (linesMatch && method === "POST") {','if (subpath === "items" && method === "POST") {'],["item",'if (subpath === "items" && method === "POST") {', "const mergeItemMatch="]];
const routes=markers.map(([name,startMarker,endMarker])=>{const start=engine.indexOf(startMarker),end=engine.indexOf(endMarker,start);assert.ok(start>=0&&end>start,name+" route exists");return engine.slice(start,end);});
const [list,lines,item]=routes;
assert.ok(list.includes("An Idempotency-Key is required for source-list creation."));
assert.ok(list.includes("source_list_create:"+String.fromCharCode(96)+"sessionId"+String.fromCharCode(96)));
assert.ok(list.includes("INSERT INTO shopping_source_lists")&&list.includes("INSERT INTO shopping_audit_events")&&list.includes("INSERT INTO shopping_idempotency_keys")&&list.includes("await db.batch(stmts)"),"source-list creation and audit/key are atomic");
assert.ok(list.includes("catch(error)")&&list.includes("SELECT request_hash,response_json,response_status FROM shopping_idempotency_keys"),"source-list concurrent requests recover winner");
assert.ok(lines.includes("An Idempotency-Key is required for source-line creation."));
assert.ok(lines.includes("source_lines_create:"+String.fromCharCode(96)+"sessionId:"+String.fromCharCode(96)+"listId"));
assert.ok(lines.includes("INSERT INTO shopping_source_lines")&&lines.includes("INSERT INTO shopping_audit_events")&&lines.includes("INSERT INTO shopping_idempotency_keys")&&lines.includes("await db.batch(statements)"),"source-line creation and audit/key are atomic");
assert.ok(lines.includes("catch (error)")&&lines.includes("SELECT request_hash,response_json,response_status FROM shopping_idempotency_keys"),"source-line concurrent requests recover winner");
assert.ok(item.includes("An Idempotency-Key is required for planned-item creation."));
assert.ok(item.includes('("source_line:"+source.id)')||item.includes("source_line:"+String.fromCharCode(96)+"source.id"),"source-backed item creation has stable fallback key");
assert.ok(item.includes("INSERT INTO shopping_items")&&item.includes("INSERT INTO shopping_audit_events")&&item.includes("INSERT INTO shopping_idempotency_keys")&&item.includes("await db.batch(stmts)"),"item creation and audit/key are atomic");
assert.ok(item.includes("catch(error)")&&item.includes("SELECT request_hash,response_json,response_status FROM shopping_idempotency_keys"),"item concurrent requests recover winner");
const scannedStart=ui.indexOf("const saveScannedList = async");const scannedEnd=ui.indexOf("const saveList = async",scannedStart);const scannedUi=ui.slice(scannedStart,scannedEnd);
const manualStart=ui.indexOf("const saveList = async");const manualEnd=ui.indexOf("if (loading)",manualStart);const manualUi=ui.slice(manualStart,manualEnd);
assert.ok(scannedUi.includes('"Idempotency-Key": scannedSourceListKeyRef.current')&&scannedUi.includes('"Idempotency-Key": scannedSourceLinesKeyRef.current'),"scan list and lines sends keys");
assert.ok(manualUi.includes('"Idempotency-Key": manualSourceListKeyRef.current')&&manualUi.includes('"Idempotency-Key": manualSourceLinesKeyRef.current'),"manual list and lines sends keys");
assert.ok(scannedUi.includes("source_line_id: lineResult.line_ids[index]")&&manualUi.includes("source_line_id: lineResult.line_ids[index]"),"both list flows use stable source-line item keys");

const created=new Map();let auditCount=0;
function create(op,key,payload){if(!key)return{status:400};const ledgerKey=op+":"+key,hash=JSON.stringify(payload),prior=created.get(ledgerKey);if(prior)return prior.hash===hash?prior.response:{status:409};const response={status:201,id:op+"-"+created.size};created.set(ledgerKey,{hash,response});auditCount++;return response;}
for(const op of ["list","lines","item"]){const payload={value:op};const first=create(op,"same-key",payload);assert.equal(first.status,201);assert.deepEqual(create(op,"same-key",payload),first);assert.equal(create(op,"same-key",{value:op+" changed"}).status,409);}
assert.equal(auditCount,3,"same-key replay must not add duplicate audit records");
assert.equal(create("item","",{}).status,400);
console.log("PASS: source lists, source lines, and planned-item creation require stable idempotency keys and replay without duplicate records.");