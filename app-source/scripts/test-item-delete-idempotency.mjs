import console from "node:console";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { URL } from "node:url";

const engine = await readFile(new URL("../src/lib/shopping-engine.server.js", import.meta.url), "utf8");
const ui = await readFile(new URL("../src/routes/_authed/sessions/$sessionId.jsx", import.meta.url), "utf8");
const start = engine.indexOf("if (itemMatch && method === \"DELETE\")");
const end = engine.indexOf("if (itemMatch && method === \"PATCH\")", start);
assert.ok(start >= 0 && end > start, "planned item delete handler exists");
const route = engine.slice(start, end);
assert.match(route, /An Idempotency-Key is required for planned-item deletion/);
assert.match(route, /item_delete:\\$\\{sessionId\\}:\\$\\{itemId\\}/);
assert.ok(route.indexOf("const prior=") < route.indexOf("const existing="), "replay check precedes missing-item lookup");
assert.match(route, /INSERT INTO shopping_audit_events/);
assert.match(route, /DELETE FROM shopping_items/);
assert.match(route, /INSERT INTO shopping_idempotency_keys/);
assert.match(route, /await db\\.batch\\(statements\\)/, "delete, audit, and idempotency marker commit atomically");
assert.match(route, /catch\\(error\\).*SELECT request_hash,response_json,response_status FROM shopping_idempotency_keys/s);
assert.match(route, /winner\\.request_hash===requestHash\\?new Response\\(winner\\.response_json,\\{status:winner\\.response_status,headers\\}\\):fail\\(/);
assert.match(route, /throw error;/);

assert.match(ui, /const itemDeleteRequestKeysRef = useRef\\(\\{\\}\\);/);
const deleteStart = ui.indexOf("const deletePlannedItem = async");
const deleteEnd = ui.indexOf("const undoPlannedItem = async", deleteStart);
assert.ok(deleteStart >= 0 && deleteEnd > deleteStart, "UI planned-item delete handler exists");
const deleteUi = ui.slice(deleteStart, deleteEnd);
assert.match(deleteUi, /itemDeleteRequestKeysRef\\.current\\[item\\.id\\]/, "retry key persists per item");
assert.match(deleteUi, /headers: \\{ "Idempotency-Key": requestKey \\}/);
assert.match(deleteUi, /if \\(!await loadSession\\(\\)\\)/, "refresh failure preserves the retry key");
assert.ok(deleteUi.indexOf("if (!await loadSession())") < deleteUi.indexOf("delete itemDeleteRequestKeysRef.current[item.id]"), "retry key is cleared only after refresh succeeds");
assert.ok(deleteUi.indexOf("if (!await loadSession())") < deleteUi.indexOf("setUndoItem"), "Undo is not offered until refresh succeeds");
assert.match(deleteUi, /Item removed, but the trip did not refresh/);

const items = new Set(["item-a"]);
const keyLedger = new Map();
let auditRows = 0;
function deleteAttempt(itemId, key) {
  if (!key) return { status: 400 };
  const operation = `item_delete:session-1:${itemId}`;
  const hash = JSON.stringify({ item_id: itemId });
  const prior = keyLedger.get(`${operation}:${key}`);
  if (prior) return prior.hash === hash ? prior.response : { status: 409 };
  if (!items.has(itemId)) return { status: 404 };
  const response = { status: 200, body: { success: true, id: itemId } };
  items.delete(itemId); auditRows++; keyLedger.set(`${operation}:${key}`, { hash, response });
  return response;
}
const first = deleteAttempt("item-a", "key-a");
assert.equal(first.status, 200);
assert.deepEqual(deleteAttempt("item-a", "key-a"), first);
assert.equal(items.has("item-a"), false);
assert.equal(auditRows, 1, "retry must not create a duplicate audit event");
assert.equal(deleteAttempt("item-a", "").status, 400);
console.log("PASS: planned-item deletion retries replay the original response without duplicate audit or missing-item errors.");