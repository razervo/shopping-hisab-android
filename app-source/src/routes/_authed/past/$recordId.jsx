import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, ChevronRight, Download, FileSpreadsheet, FileText, Loader2, Package, ReceiptText, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/cloudflareClient";
import { inr, inrPaise, ddmmyyyy, prettyDate, formatQty } from "@/lib/format";
import { exportRecordsCSV } from "@/lib/export";
import { PriceComparisonPanel } from "@/components/shopping/PriceComparisonPanel";
import { SHOPPING_CATEGORIES, groupShoppingItems, inferShoppingCategory } from "@/lib/shopping-categories";

export const Route = createFileRoute("/_authed/past/$recordId")({
  head: () => ({ meta: [{ title: "Past Purchase · Shopping Hisab" }] }),
  component: PastRecordPage,
});

function PastRecordPage() {
  const navigate = useNavigate();
  const { recordId } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  const returnToPast = () => navigate({ to: "/past" });

  useEffect(() => {
    let cancelled = false;
    base44.entities.ShoppingRecord.get(recordId)
      .then((r) => !cancelled && setRecord(r))
      .catch(() => !cancelled && setError(true));
    return () => { cancelled = true; };
  }, [recordId]);

  if (error) {
    return (
      <div className="min-h-full bg-bg-page pb-safe-nav animate-fade-in">
        <div className="mx-auto max-w-2xl px-4 pt-6 sm:px-5 text-center py-12">
          <p className="text-sm font-semibold text-destructive">This shopping record was not found</p>
          <button
            type="button"
            onClick={returnToPast}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-bold text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to past shopping
          </button>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-full bg-bg-page pb-safe-nav animate-fade-in">
        <div className="mx-auto max-w-2xl px-4 pt-6 sm:px-5 animate-pulse space-y-4">
          <div className="h-12 w-1/2 rounded bg-slate-200" />
          <div className="h-64 rounded-[24px] bg-slate-200" />
        </div>
      </div>
    );
  }

  const isVerified = record.source === "bill" || record.reconciliation_status === "complete";
  const items = record.items || [];
  const groupedItems = groupShoppingItems(items);
  const total = Number(record.total) || 0;

  return (
    <div className="min-h-full bg-bg-page pb-safe-nav animate-fade-in">
      {/* Header */}
      <header className="sticky top-16 z-sticky bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-5">
        <div className="mx-auto max-w-2xl py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <Link
                to="/past"
                className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground mb-2 hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Past Shopping
              </Link>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">{record.shop_name || "Shopping"}</h1>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isVerified
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}>
                  {isVerified ? "Verified" : "Unverified"}
                </span>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-text-tertiary">
                <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{prettyDate(record.date)}</span>
                <span>{items.length} {items.length === 1 ? "item" : "items"}</span>
                <span>Source: {record.source}</span>
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-medium text-text-secondary">Total</p>
              <p className="tnum text-2xl font-extrabold text-text-primary">{inr(total)}</p>
            </div>
          </div>

          {/* Action Bar */}
          <div className="mt-4 flex flex-wrap gap-2">
            {isVerified && (
              <button
                type="button"
                onClick={() => setShowCompare(true)}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-[13px] font-bold text-white"
              >
                <Sparkles className="h-4 w-4" /> Compare Online
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                // Duplicate to new plan trip
                navigate({ to: "/plan", search: { duplicateFrom: recordId } });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-bold text-text-secondary hover:bg-slate-50"
            >
              <Package className="h-4 w-4" /> Re-shop
            </button>
            <button
              type="button"
              onClick={() => exportRecordsCSV([record], `shopping-hisab-${record.shop_name || "purchase"}-${record.date}`)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-[13px] font-bold text-text-secondary hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-4 w-4" /> Export CSV
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-2xl px-4 pt-4 sm:px-5">
        {/* Items by Category */}
        <div className="space-y-4">
          {groupedItems.length > 0 ? (
            groupedItems.map(([category, catItems]) => (
              <div key={category} className="space-y-2">
                <h3 className="px-1 text-sm font-bold text-text-tertiary uppercase tracking-wide">{category}</h3>
                {catItems.map((item) => (
                  <div
                    key={item.id || Math.random()}
                    className="card-unified p-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-text-primary truncate">{item.name || item.product_name || "Unnamed item"}</p>
                        <p className="mt-0.5 text-sm text-text-tertiary">
                          {formatQty(item.qty, item.unit)}
                          {item.price && <span className="ml-2">@ {inr(item.price)}</span>}
                          {item.estimated_price && item.estimated_price !== item.price && <span className="ml-2 text-text-tertiary line-through">{inr(item.estimated_price)}</span>}
                        </p>
                        {item.brand && <p className="mt-0.5 text-xs text-text-tertiary">{item.brand}</p>}
                        {item.pack_size && <p className="mt-0.5 text-xs text-text-tertiary">Pack: {item.pack_size}</p>}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="tnum font-bold text-text-primary">
                          {inr((Number(item.price) || 0) * (Number(item.qty) || 1))}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))
          ) : (
            <div className="card-unified rounded-[24px] border-dashed border-slate-200 p-8 text-center">
              <Package className="h-12 w-12 mx-auto text-slate-300" strokeWidth={1.5} />
              <p className="mt-4 text-lg font-semibold text-text-secondary">No items</p>
            </div>
          )}

          {/* Bill attachment */}
          {record.bill_file_uri && (
            <div className="card-unified p-4 border-l-4 border-emerald-500">
              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <ReceiptText className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-text-primary">Verified bill attached</p>
                  <p className="mt-0.5 text-sm text-text-tertiary">This purchase is marked as verified with a bill upload</p>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {record.notes && (
            <div className="card-unified p-4">
              <p className="font-semibold text-text-primary">Notes</p>
              <p className="mt-1 text-sm text-text-secondary whitespace-pre-wrap">{record.notes}</p>
            </div>
          )}

          {/* Online Comparison */}
          {showCompare && (
            <div className="mt-6 animate-slide-down">
              <PriceComparisonPanel
                items={items.map(i => ({
                  name: i.name || i.product_name,
                  quantity: i.qty || 1,
                  unit: i.unit || "pcs",
                  paidPaise: Math.round((Number(i.price) || 0) * 100),
                }))}
                paidTotalPaise={Math.round(total * 100)}
              />
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowCompare(false)}
                  className="rounded-full border border-slate-200 bg-white py-2 px-4 text-sm font-semibold text-text-secondary"
                >
                  Close comparison
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
