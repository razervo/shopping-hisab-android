/* global console */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { URL } from "node:url";

const engine = await readFile(new URL("../src/lib/shopping-engine.server.js", import.meta.url), "utf8");
const ui = await readFile(new URL("../src/routes/_authed/sessions/$sessionId.jsx", import.meta.url), "utf8");

const billStart = engine.indexOf('if (billMatch && ["GET","PATCH"].includes(method))');
const billEnd = engine.indexOf("const purchaseLinesMatch=", billStart);
assert.ok(billStart >= 0 && billEnd > billStart, "bill PATCH route exists");
const billPatch = engine.slice(billStart, billEnd);
assert.ok(billPatch.includes('if(!requestKey)return fail("An Idempotency-Key is required for bill updates.",400);'));
assert.match(billPatch, /bill_patch:\$\{sessionId\}:\$\{billId\}/);
assert.match(billPatch, /request_hash,response_json,response_status/);
assert.match(billPatch, /prior\.request_hash===requestHash\?new Response\(prior\.response_json,\{status:prior\.response_status,headers\}\):fail\(/);
assert.ok(billPatch.indexOf("const prior=") < billPatch.lastIndexOf("const existing=await db.prepare"), "bill retry lookup precedes resource existence check so deleted bills still replay");
assert.match(billPatch, /INSERT INTO shopping_audit_events/);
assert.match(billPatch, /INSERT INTO shopping_idempotency_keys/);
assert.match(billPatch, /try\{await db\.batch\(statements\);\}catch\(cause\)/);
assert.match(billPatch, /winner\.request_hash===requestHash\?new Response\(winner\.response_json,\{status:winner\.response_status,headers\}\):fail\(/);
assert.match(billPatch, /throw cause;/);
assert.match(billPatch, /return json\(responseBody\);/);

const lineStart = engine.indexOf('if(purchaseLineMatch && method==="PATCH"){');
const lineEnd = engine.indexOf('if(purchaseLineMatch && method==="DELETE"){', lineStart);
assert.ok(lineStart >= 0 && lineEnd > lineStart, "bill-line PATCH route exists");
const linePatch = engine.slice(lineStart, lineEnd);
assert.ok(linePatch.includes('if(!requestKey)return fail("An Idempotency-Key is required for bill-line updates.",400);'));
assert.match(linePatch, /bill_line_patch:\$\{sessionId\}:\$\{routeBillId\}:\$\{lineId\}/);
assert.match(linePatch, /prior\.request_hash===requestHash\?new Response\(prior\.response_json,\{status:prior\.response_status,headers\}\):fail\(/);
assert.ok(linePatch.indexOf("const prior=") < linePatch.indexOf("const line=await db.prepare"), "bill-line retry lookup precedes resource existence check so deleted lines still replay");
assert.match(linePatch, /INSERT INTO shopping_audit_events/);
assert.match(linePatch, /INSERT INTO shopping_idempotency_keys/);
assert.match(linePatch, /try\{await db\.batch\(statements\);\}catch\(cause\)/);
assert.match(linePatch, /winner\.request_hash===requestHash\?new Response\(winner\.response_json,\{status:winner\.response_status,headers\}\):fail\(/);
assert.match(linePatch, /throw cause;/);
assert.match(linePatch, /return json\(responseBody\);/);

const updateStatusStart = ui.indexOf("const updateBillStatus = async");
const updateStatusEnd = ui.indexOf("const mergePlannedItem", updateStatusStart);
const statusUi = ui.slice(updateStatusStart, updateStatusEnd);
assert.match(statusUi, /billStatusRequestKeysRef\.current\[billId\]/);
assert.match(statusUi, /payloadText/);
assert.match(statusUi, /headers: \{ "Idempotency-Key": requestKey\.key \}/);
assert.match(statusUi, /if \(!await loadSession\(\)\)/);
assert.ok(statusUi.indexOf("if (!await loadSession())") < statusUi.indexOf("delete billStatusRequestKeysRef.current[billId]"), "bill status key is only cleared after a successful refresh");

const editStart = ui.indexOf("const saveBillLineEdit = async");
const editEnd = ui.indexOf("const deleteBillLine = async", editStart);
const editUi = ui.slice(editStart, editEnd);
assert.match(editUi, /billLineEditRequestKeysRef\.current\[lineId\]/);
assert.match(editUi, /editPayloadText/);
assert.match(editUi, /headers: \{ "Idempotency-Key": editRequestKey\.key \}/);
assert.match(editUi, /if \(!await loadSession\(\)\)/);
assert.ok(editUi.indexOf("if (!await loadSession())") < editUi.indexOf("delete billLineEditRequestKeysRef.current[lineId]"), "bill-line edit key is only cleared after successful refresh");
assert.ok(editUi.indexOf("if (!await loadSession())") < editUi.indexOf("setBillLineEditDrafts"), "bill-line edit draft survives refresh failure");
console.log("PASS: bill and bill-line PATCH operations are retry-keyed, atomic with audit records, replay same-payload race winners, reject conflicting payloads, and preserve UI retry state on refresh failure.");