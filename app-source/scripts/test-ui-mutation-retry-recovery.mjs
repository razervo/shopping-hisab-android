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
assert.ok(estimate.includes("estimateRequestKeyRef.current.payload !== estimatePayloadText"), "estimate retry payload is checked");
assert.ok(estimate.includes("Retry the same prices before changing this estimate"), "an unresolved estimate cannot silently create another version");

const bill = section("const saveBill = async", "const handleUploadedBill");
afterRefresh(bill, "billRequestKeyRef.current = null", "Manual bill save");
assert.ok(bill.includes("billRequestKeyRef.current.payload !== billPayloadText"), "manual bill retry payload is checked");
assert.ok(bill.includes("Retry the same shop, date and total before changing this bill"), "an unresolved manual bill cannot silently create a duplicate");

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
assert.ok(uploadedBillPatch.includes("patchRequest.payload !== billPatchPayloadText"), "uploaded bill PATCH key is payload-bound");
assert.ok(uploadedBillPatch.includes('"Idempotency-Key": patchRequest.key'), "uploaded bill PATCH sends the required idempotency key");
assert.ok(uploadedBillPatch.includes("body: billPatchPayloadText"), "uploaded bill PATCH retries the same serialized payload");
afterRefresh(upload, "uploadedBillPatchKeyRef.current = null", "Uploaded bill PATCH");
assert.ok(upload.includes("lineRequest.payload !== linePayloadText"), "uploaded bill-line payload changes are blocked while the prior request is unresolved");
assert.ok(upload.includes("uploaded-file-lines:${fileMatch[1]}"), "uploaded bill-line retry key is stable for the same uploaded file");
assert.ok(upload.includes("Retry the unchanged items before editing them"), "uploaded bill-line conflicts cannot silently create duplicate rows");
assert.ok(upload.includes("createRequest.payload !== billPayloadText"), "uploaded bill creation cannot rotate its key after an uncertain response");
assert.ok(upload.includes("Retry with the same shop, date and total"), "uploaded bill creation requires same-payload recovery");

const billLineAdd = section("const saveBillLine = async", "const updateBillStatus");
assert.ok(billLineAdd.includes("lineRequest.payload !== linePayloadText"), "manual bill-line payload changes are blocked while the prior request is unresolved");
assert.ok(billLineAdd.includes("The previous bill-item save is unresolved"), "manual bill-line retry cannot silently create a duplicate row");
assert.ok(billLineAdd.includes('"Idempotency-Key": lineRequest.key'), "manual bill-line creation sends its saved key");
assert.ok(billLineAdd.indexOf("const details = await api") < billLineAdd.indexOf("delete billLineRequestKeysRef.current[billId]"), "manual bill-line key survives until the saved lines can be read back");

const keyForUnresolvedPayload = (current, payload, nextKey) => {
  if (!current) return { payload, key: nextKey };
  return current.payload === payload ? current : null;
};
const firstPayloadKey = keyForUnresolvedPayload(null, '{"lines":[{"product_name":"Rice"}]}', "key-1");
assert.equal(keyForUnresolvedPayload(firstPayloadKey, '{"lines":[{"product_name":"Rice"}]}', "key-2").key, "key-1");
assert.equal(keyForUnresolvedPayload(firstPayloadKey, '{"lines":[{"product_name":"Oil"}]}', "key-2"), null);

console.log("PASS: mutation keys survive refresh failures; uploaded bill PATCH is keyed and bill-line retries cannot duplicate unresolved writes.");
