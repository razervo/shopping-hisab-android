import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, Loader2, Package, Plus, ReceiptText, Search } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/cloudflareClient";
import { inr, inrPaise, ddmmyyyy, prettyDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/past/")({
  head: () => ({ meta: [{ title: "Past Shopping · Shopping Hisab" }] }),
  component: PastPage,
});

function PastPage() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all, verified, unverified
  const [shopFilter, setShopFilter] = useState("");
  const [fromFilter, setFromFilter] = useState("");
  const [toFilter, setToFilter] = useState("");

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/shopping/records", { credentials: "include", cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not load past shopping.");
      setRecords(Array.isArray(result.records) ? result.records : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filteredRecords = records.filter(r => {
    const nameMatch = !search || (r.shop_name || "").toLowerCase().includes(search.toLowerCase());
    const shopMatch = !shopFilter || (r.shop_name || "").toLowerCase().includes(shopFilter.toLowerCase());
    const fromMatch = !fromFilter || r.date >= fromFilter;
    const toMatch = !toFilter || r.date <= toFilter;
    const filterMatch = filter === "all" || (filter === "verified" && (r.source === "bill" || r.reconciliation_status === "complete")) || (filter === "unverified" && r.source !== "bill" && r.reconciliation_status !== "complete");
    return nameMatch && shopMatch && fromMatch && toMatch && filterMatch;
  });

  if (loading) {
    return (
      <div className="min-h-full bg-bg-page pb-safe-nav animate-fade-in">
        <div className="mx-auto max-w-2xl px-4 pt-6 sm:px-5 space-y-4">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-28 rounded-[24px] bg-slate-200" />
            <div className="h-28 rounded-[24px] bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-bg-page pb-safe-nav animate-fade-in">
      <div className="mx-auto max-w-2xl px-4 pt-6 sm:px-5">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-[24px] font-extrabold leading-tight tracking-tight">Past Shopping</h1>
            <p className="mt-1 text-[13.5px] text-muted-foreground">
              Your completed purchases — verified & unverified
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Log Purchase
          </button>
        </div>

        {/* Create Past Purchase Form */}
        {showCreate && (
          <PastPurchaseForm
            onClose={() => setShowCreate(false)}
            onSaved={loadRecords}
          />
        )}

        {/* Filters */}
        <div className="card-unified p-4 space-y-3 mb-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shop name…"
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["all", "verified", "unverified"].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                  filter === f ? "bg-primary text-primary-foreground" : "bg-slate-100 text-text-secondary hover:bg-slate-200"
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200">
            <Input
              type="text"
              value={shopFilter}
              onChange={(e) => setShopFilter(e.target.value)}
              placeholder="Shop name"
            />
            <Input
              type="date"
              value={fromFilter}
              onChange={(e) => setFromFilter(e.target.value)}
              placeholder="From"
            />
            <Input
              type="date"
              value={toFilter}
              onChange={(e) => setToFilter(e.target.value)}
              placeholder="To"
            />
          </div>
        </div>

        {/* Records List */}
        <div className="space-y-2.5">
          {filteredRecords.length === 0 ? (
            <div className="card-unified rounded-[24px] border-dashed border-slate-200 p-8 text-center">
              <Package className="h-12 w-12 mx-auto text-slate-300" strokeWidth={1.5} />
              <p className="mt-4 text-lg font-semibold text-text-secondary">No past purchases</p>
              <p className="mt-1 text-sm text-text-tertiary">Log your first completed shopping trip</p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-bold text-primary-foreground"
              >
                <Plus className="h-4 w-4" /> Log purchase
              </button>
            </div>
          ) : (
            filteredRecords.map((r, i) => (
              <Link
                key={r.id}
                to="/past/$recordId"
                params={{ recordId: r.id }}
                className="card-unified card-interactive p-4 group block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-extrabold text-text-primary">{r.shop_name || "Shopping"}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-text-tertiary">
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{prettyDate(r.date)}</span>
                      <span>{r.item_count} {r.item_count === 1 ? "item" : "items"}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        r.source === "bill" || r.reconciliation_status === "complete"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}>
                        {r.source === "bill" || r.reconciliation_status === "complete" ? "Verified" : "Unverified"}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="tnum text-xl font-extrabold text-text-primary">{inr(r.total)}</p>
                    <p className="mt-0.5 text-xs font-semibold text-primary flex items-center gap-1 justify-end">
                      <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                    </p>
                  </div>
                </div>
              </Link>
            ))
          )}

          <Link to="/history" className="mt-4 flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white py-3 text-[13px] font-bold text-text-secondary hover:bg-slate-50">
            View all history <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// Past Purchase Form Component
function PastPurchaseForm({ onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [method, setMethod] = useState("manual");
  const [shopName, setShopName] = useState("");
  const [date, setDate] = useState(() => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
  });
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ id: Math.random().toString(36).slice(2), name: "", qty: 1, unit: "pcs", price: "", productType: "unsure", brand: "", packSize: "" }]);
  const [voiceText, setVoiceText] = useState("");
  const [billUri, setBillUri] = useState("");
  const [collisionItems, setCollisionItems] = useState([]);
  const [collisionChoices, setCollisionChoices] = useState({});
  const [showCollisionModal, setShowCollisionModal] = useState(false);
  const [draft, setDraft] = useState(null);

  const total = items.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0), 0);

  const handleScanBill = async (extracted, fileUri) => {
    setBillUri(fileUri);
    setDraft(extracted);
    // Check collisions
    const existingNames = items.filter(i => i.name.trim()).map(i => i.name);
    const incomingNames = extracted.items.map(i => i.name);
    const duplicates = findDuplicateShoppingNames(
      items.filter(i => i.name.trim()).map(i => ({ product_name: i.name })),
      incomingNames
    );
    if (duplicates.length > 0) {
      const collisionData = extracted.items
        .filter(i => duplicates.includes(i.name))
        .map(i => ({
          incoming: i,
          existing: items.find(e => e.name === i.name),
        }));
      setCollisionItems(collisionData);
      setShowCollisionModal(true);
    } else {
      setItems(extracted.items.map((item, idx) => ({
        id: `item-${Date.now()}-${idx}`,
        name: item.name,
        qty: item.qty || 1,
        unit: item.unit || "pcs",
        price: item.price || "",
        productType: item.productType || "unsure",
        brand: item.brand || "",
        packSize: item.packSize || "",
      })));
      toast.success(`Added ${extracted.items.length} items from bill`);
    }
  };

  const handleSave = async () => {
    if (!shopName.trim()) return toast.error("Enter shop name");
    if (!items.some(i => i.name.trim())) return toast.error("Add at least one item");
    if (saving) return;
    setSaving(true);
    try {
      const response = await fetch("/api/shopping/records", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shop_name: shopName.trim(),
          date,
          notes: notes.trim(),
          items: items.filter(i => i.name.trim()).map(i => ({
            name: i.name,
            qty: i.qty,
            unit: i.unit,
            price: i.price,
            estimated_price: i.price,
            amount: (Number(i.qty) || 0) * (Number(i.price) || 0),
            product_type: i.productType,
            brand: i.brand,
            pack_size: i.packSize,
          })),
          source: method === "bill" ? "bill" : "manual",
          bill_file_uri: billUri,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Failed to save");
      toast.success("Purchase saved");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (showCollisionModal && collisionItems.length > 0) {
    return (
      <>
        <div className="fixed inset-0 z-modal-backdrop bg-black/50 backdrop-blur-sm" />
        <div className="fixed inset-x-0 bottom-0 z-modal mx-auto max-w-2xl animate-slide-up-from-bottom bg-white rounded-t-[28px] p-4 sm:p-6 safe-bottom">
          <div className="sticky top-0 bg-white -mx-4 -mt-4 px-4 sm:mx-6 sm:mt-6 pb-4 border-b border-slate-200">
            <h3 className="text-lg font-extrabold text-text-primary">Resolve duplicates</h3>
            <p className="mt-1 text-sm text-text-tertiary">Scanned items match existing items. Choose how to handle each.</p>
          </div>
          <div className="max-h-[50vh] overflow-y-auto space-y-3">
            {collisionItems.map(({ incoming, existing }, idx) => (
              <div key={idx} className="card-unified p-4">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="bg-amber-50 p-3 rounded-xl">
                    <p className="text-xs font-semibold text-amber-700">Scanned</p>
                    <p className="font-medium text-text-primary">{incoming.name}</p>
                    <p className="text-sm text-text-tertiary">{incoming.qty} {incoming.unit} @ {inr(incoming.price || 0)}</p>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-xl">
                    <p className="text-xs font-semibold text-emerald-700">Existing</p>
                    <p className="font-medium text-text-primary">{existing?.name || "New item"}</p>
                    <p className="text-sm text-text-tertiary">{existing?.qty} {existing?.unit} @ {inr(existing?.price || 0)}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries({ merge: "Merge / Update Qty", keep_both: "Keep Both", overwrite: "Overwrite", skip: "Skip" }).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCollisionChoices(prev => ({ ...prev, [incoming.name]: key }))}
                      className={`rounded-xl py-2 text-sm font-semibold transition-colors ${
                        collisionChoices[incoming.name] === key
                          ? "bg-primary text-primary-foreground"
                          : "bg-slate-100 text-text-secondary hover:bg-slate-200"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="sticky bottom-0 bg-white mt-4 -mx-4 -mb-4 px-4 sm:mx-6 sm:mb-6 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                // Apply choices
                const newItems = [...items];
                collisionItems.forEach(({ incoming, existing }) => {
                  const choice = collisionChoices[incoming.name];
                  if (choice === "merge" && existing) {
                    const idx = newItems.findIndex(i => i.id === existing.id);
                    if (idx >= 0) newItems[idx] = { ...newItems[idx], qty: newItems[idx].qty + incoming.qty };
                  } else if (choice === "keep_both") {
                    newItems.push({ id: `item-${Date.now()}-${Math.random()}`, ...incoming });
                  } else if (choice === "overwrite" && existing) {
                    const idx = newItems.findIndex(i => i.id === existing.id);
                    if (idx >= 0) newItems[idx] = { ...newItems[idx], ...incoming };
                  } else if (choice === "skip") {
                    // Do nothing
                  } else if (!existing) {
                    newItems.push({ id: `item-${Date.now()}-${Math.random()}`, ...incoming });
                  }
                });
                setItems(newItems);
                setShowCollisionModal(false);
                setCollisionItems([]);
                setCollisionChoices({});
              }}
              disabled={Object.keys(collisionChoices).length !== collisionItems.length}
              className="w-full rounded-full bg-primary py-3 text-[13px] font-bold text-primary-foreground disabled:opacity-60"
            >
              Apply & Continue
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="card-unified p-4 space-y-4 animate-slide-down">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-text-primary">Log past purchase</h3>
        <button type="button" onClick={onClose} className="p-2 text-text-tertiary hover:text-text-primary">✕</button>
      </div>

      {/* Method Selector */}
      <div className="flex gap-2">
        {["manual", "bill", "bulk"].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMethod(m)}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
              method === m
                ? "bg-primary text-primary-foreground"
                : "bg-slate-100 text-text-secondary hover:bg-slate-200"
            }`}
          >
            {m === "manual" && "Manual entry"}
            {m === "bill" && "Scan bill"}
            {m === "bulk" && "Bulk paste"}
          </button>
        ))}
      </div>

      {/* Basic Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">Shop name</label>
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="e.g., Big Bazaar"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Items based on method */}
      {method === "manual" && (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <PastItemRow
              key={item.id}
              item={item}
              index={idx}
              onChange={(changes) => setItems(prev => prev.map((i, i2) => i2 === idx ? { ...i, ...changes } : i))}
              onRemove={() => setItems(prev => prev.filter((_, i2) => i2 !== idx))}
            />
          ))}
          <button
            type="button"
            onClick={() => setItems(prev => [...prev, { id: Math.random().toString(36).slice(2), name: "", qty: 1, unit: "pcs", price: "", productType: "unsure", brand: "", packSize: "" }])}
            className="w-full rounded-xl border-2 border-dashed border-slate-300 py-3 text-sm font-semibold text-text-tertiary hover:border-primary hover:text-primary"
          >
            + Add item
          </button>
        </div>
      )}

      {method === "bill" && (
        <BillUploader purpose="final_bill" onExtracted={handleScanBill} compact />
      )}

      {method === "bulk" && (
        <div className="space-y-3">
          <textarea
            placeholder="Paste items (one per line):\nApple 2 kg 120\nMilk 1 L 60\nBread 1 pkt 45"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 h-32 resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            onChange={(e) => {
              const lines = e.target.value.split("\n").filter(l => l.trim());
              const parsed = lines.map((line, i) => {
                const parts = line.trim().split(/\s+/);
                const price = parseFloat(parts[parts.length - 1]);
                const qty = parseFloat(parts[parts.length - 2]);
                const unit = parts[parts.length - 3];
                const name = parts.slice(0, -3).join(" ") || line;
                return {
                  id: `bulk-${Date.now()}-${i}`,
                  name,
                  qty: isNaN(qty) ? 1 : qty,
                  unit: isNaN(price) ? (parts[parts.length - 1] || "pcs") : (unit || "pcs"),
                  price: isNaN(price) ? "" : price,
                  productType: "unsure",
                  brand: "",
                  packSize: "",
                };
              });
              setItems(parsed);
            }}
          />
          <p className="text-sm text-text-tertiary">Format: <code className="text-text-secondary">Item name quantity unit price</code> (one per line)</p>
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-text-secondary mb-1">Notes (optional)</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any notes about this purchase"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 h-20 resize-none focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Total */}
      <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-text-secondary">Total</p>
          <p className="tnum text-2xl font-extrabold text-text-primary">{inr(total)}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-slate-200 bg-white py-3 text-[13px] font-bold text-text-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 rounded-full bg-primary py-3 text-[13px] font-bold text-primary-foreground disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save purchase"}
          </button>
        </div>
      </div>
    </div>
  );
}

function PastItemRow({ item, index, onChange, onRemove }) {
  const [unit, setUnit] = useState(item.unit || "pcs");
  const UNIT_OPTIONS = ["pcs", "kg", "g", "L", "ml", "pkt", "dozen", "box", "bottle", "can", "bag"];

  return (
    <div className="card-unified-sm p-3 space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-text-tertiary">#{index + 1}</span>
        <input
          type="text"
          value={item.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Item name"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button type="button" onClick={onRemove} className="p-2 text-text-tertiary hover:text-destructive" aria-label="Remove item">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <input
          type="number"
          step="0.01"
          value={item.qty}
          onChange={(e) => onChange({ qty: parseFloat(e.target.value) || 1 })}
          className="col-span-1 rounded-xl border border-slate-200 bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="Qty"
        />
        <select
          value={unit}
          onChange={(e) => { setUnit(e.target.value); onChange({ unit: e.target.value }); }}
          className="col-span-1 rounded-xl border border-slate-200 bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
        </select>
        <input
          type="number"
          step="0.01"
          value={item.price}
          onChange={(e) => onChange({ price: e.target.value })}
          placeholder="Price"
          className="col-span-1 rounded-xl border border-slate-200 bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>
    </div>
  );
}

// Helper function for collision detection
function findDuplicateShoppingNames(existingItems = [], incomingNames = []) {
  const normalize = (name) => String(name || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "").trim();
  const existing = new Set(existingItems.filter((item) => item?.product_name || item?.name).map((item) => normalize(item?.product_name || item?.name)).filter(Boolean));
  const seenIncoming = new Set();
  const duplicates = [];
  for (const name of incomingNames) {
    const key = normalize(name);
    if (!key) continue;
    if (existing.has(key) || seenIncoming.has(key)) duplicates.push(String(name).trim());
    seenIncoming.add(key);
  }
  return [...new Set(duplicates)];
}
