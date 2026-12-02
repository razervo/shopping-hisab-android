import console from "node:console";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { URL } from "node:url";

const ui = await readFile(new URL("../src/routes/_authed/sessions/$sessionId.jsx", import.meta.url), "utf8");
const section = (startMarker, endMarker) => {
  const start = ui.indexOf(startMarker);
  const end = ui.indexOf(endMarker, start + startMarker.length);
  assert.ok(start >= 0 && end > start, `section not found: ${startMarker}`);
  return ui.slice(start, end);
};
const afterRefresh = (code, resetMarker, label) => {
  const refresh = code.indexOf("if (!await loadSession())");
  const reset = code.indexOf(resetMarker);
  assert.ok(refresh >= 0 && reset > refresh, `${label}: retry key/state reset must happen only after a successful refresh guard`);
};

const loadStart = ui.indexOf("const loadSession = useCallback(async");
const loadEnd = ui.indexOf("}, [sessionId]);", loadStart);
const loader = ui.slice(loadStart, loadEnd);
assert.ok(loader.includes("return true;"));
assert.ok(loader.includes("return false;"));

const undo = section("const undoPlannedItem = async", "const loadBillLines = async");
assert.ok(undo.includes('headers: { "Idempotency-Key": undoRestoreRequestKeyRef.current.key }'), "Undo restoration must send a retry key");
assert.ok(undo.includes("undoRestoreRequestKeyRef.current.payload"));
afterRefresh(undo, "undoRestoreRequestKeyRef.current = null", "Undo restore");
afterRefresh(undo, "setUndoItem(null)", "Undo restore");

const estimate = section("const saveEstimate = async", "const saveBill = async");
afterRefresh(estimate, "estimateRequestKeyRef.current = null", "Estimate save");

const bill = section("const saveBill = async", "const handleUploadedBill");
afterRefresh(bill, "billRequestKeyRef.current = null", "Manual bill save");
assert.ok(bill.includes("billRequestKeyRef.current.payload !== billPayloadText"), "manual bill key is payload-bound");

const upload = section("const saveUploadedBill = async", "const updateBillStatus");
afterRefresh(upload, "uploadedBillCreateKeyRef.current = null", "Uploaded bill save");
afterRefresh(upload, "setUploadedBillDraft(null)", "Uploaded bill save");

const confirm = section("const confirmSession = async", "const moveListItem");
afterRefresh(confirm, "confirmationRequestKeyRef.current = null", "Trip confirmation");

const scanned = section("const saveScannedList = async", "const saveList = async");
afterRefresh(scanned, "scannedSourceListKeyRef.current = null", "Scanned list save");
afterRefresh(scanned, "setScannedDraft(null)", "Scanned list save");

const manualList = section("const saveList = async", "if (loading)");
afterRefresh(manualList, "manualSourceListKeyRef.current = null", "Manual list save");
afterRefresh(manualList, "setRows([blankRow()])", "Manual list save");

const billDelete = section("const deleteBill = async", "const editBillLine");
afterRefresh(billDelete, "delete billDeleteKeysRef.current[billId]", "Bill delete");

const billLineDelete = section("const deleteBillLine = async", "const handleScannedList");
afterRefresh(billLineDelete, "delete billLineDeleteRequestKeysRef.current[lineId]", "Bill-line delete");


const engine = await readFile(new URL("../src/lib/shopping-engine.server.js", import.meta.url), "utf8");
const billPatchRoute = sectionFrom(engine, 'if (billMatch && ["GET","PATCH"].includes(method))', "const purchaseLinesMatch=");
assert.ok(billPatchRoute.includes("An Idempotency-Key is required for bill updates."), "bill PATCH API requires a retry key");

function sectionFrom(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.ok(start >= 0 && end > start, `section not found: ${startMarker}`);
  return source.slice(start, end);
}

const uploadedBillPatch = upload.slice(upload.indexOf("const billPatchPayload ="), upload.indexOf("if (lines.length)"));
assert.ok(uploadedBillPatch.includes("uploadedBillPatchKeyRef.current.payload !== billPatchPayloadText"), "uploaded bill PATCH key is payload-bound");
assert.ok(uploadedBillPatch.includes('"Idempotency-Key": patchRequest.key'), "uploaded bill PATCH sends the required idempotency key");
assert.ok(uploadedBillPatch.includes("body: billPatchPayloadText"), "uploaded bill PATCH retries the same serialized payload");
afterRefresh(upload, "uploadedBillPatchKeyRef.current = null", "Uploaded bill PATCH");
assert.ok(upload.includes("uploadedBillLinesKeyRef.current.payload !== linePayloadText"), "uploaded bill-line key rotates when reviewed lines change");
assert.ok(upload.includes("uploaded-file-lines:${fileMatch[1]}:${linePayloadHash}"), "uploaded bill-line retry key is stable for the same file and payload");

const billLineAdd = section("const saveBillLine = async", "const updateBillStatus");
assert.ok(billLineAdd.includes("billLineRequestKeysRef.current[billId].payload !== linePayloadText"), "manual bill-line key is payload-bound");
assert.ok(billLineAdd.includes('"Idempotency-Key": lineRequest.key'), "manual bill-line creation sends its saved key");
assert.ok(billLineAdd.indexOf("const details = await api") < billLineAdd.indexOf("delete billLineRequestKeysRef.current[billId]"), "manual bill-line key survives until the saved lines can be read back");

const keyForPayload = (current, payload, nextKey) =>
  !current || current.payload !== payload ? { payload, key: nextKey } : current;
const firstPayloadKey = keyForPayload(null, '{"lines":[{"product_name":"Rice"}]}', "key-1");
assert.equal(keyForPayload(firstPayloadKey, '{"lines":[{"product_name":"Rice"}]}', "key-2").key, "key-1");
assert.equal(keyForPayload(firstPayloadKey, '{"lines":[{"product_name":"Oil"}]}', "key-2").key, "key-2");

console.log("PASS: mutation keys survive refresh failures; uploaded bill PATCH and bill-line create retries are payload-bound.");
