import { useState } from "react";
import { Loader2, ShoppingCart, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { inrPaise } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PriceComparisonPanel({ items = [], paidTotalPaise = 0, pinCode = "", autoRun = false }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    if (!items.length) return toast.error("No purchased items to compare.");
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/compare-basket", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(i => ({
            name: i.name || i.product_name,
            quantity: i.quantity ?? i.qty ?? i.planned_quantity ?? 1,
            unit: i.unit || "pcs",
            paidPaise: i.paidPaise ?? i.amountPaise ?? null,
          })),
          paidTotalPaise,
          pinCode,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Comparison unavailable.");
      setResult(data);
    } catch (e) {
      setError(e.message || "Online comparison failed.");
      toast.error(e.message || "Online comparison failed.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-run if requested (for completed trips)
  if (autoRun && !result && !loading) {
    run();
  }

  const isProfit = result && result.netDiffPaise >= 0;
  const verdictIcon = isProfit ? TrendingUp : TrendingDown;
  const verdictColor = isProfit ? "emerald" : "orange";
  const verdictBg = isProfit ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-orange-50 text-orange-800 border-orange-200";
  const verdictText = isProfit ? "Savings / Profit" : "Loss / Paid More";

  return (
    <section className="card-unified p-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-extrabold text-text-primary">Online Basket Comparison</h3>
          <p className="mt-0.5 text-sm text-text-tertiary">
            Compares your actual spend against online prices (BigBasket, Blinkit, local estimates)
          </p>
        </div>
        {!result && (
          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
            {loading ? "Comparing…" : "Compare Online"}
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-sm font-semibold text-destructive mb-4">
          {error}
          <button
            type="button"
            onClick={run}
            className="ml-2 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {result && (
        <div className="space-y-4 animate-slide-up">
          {/* Verdict Card - Main Result */}
          <div className={cn("rounded-xl border p-4", verdictBg)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", isProfit ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600")}>
                  <verdictIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">{verdictText}</p>
                  <p className="tnum text-2xl font-extrabold">{inrPaise(Math.abs(result.netDiffPaise))}</p>
                </div>
              </div>
              <p className="text-sm text-text-secondary text-right">
                {isProfit
                  ? "You saved compared to online prices"
                  : "You paid more than online prices"}
              </p>
            </div>
          </div>

          {/* Totals Summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">Your Actual Total</p>
              <p className="mt-1 tnum text-xl font-extrabold text-text-primary">{inrPaise(result.paidTotalPaise)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">Online Estimate</p>
              <p className="mt-1 tnum text-xl font-extrabold text-text-primary">{inrPaise(result.onlineTotalPaise)}</p>
            </div>
          </div>

          {/* Item Breakdown (Collapsible) */}
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer py-2 text-sm font-semibold text-text-secondary">
              <span>Item breakdown ({result.items.length} items)</span>
              <span className="text-text-tertiary">▼</span>
            </summary>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-text-tertiary">
                    <th className="py-2 pr-2 font-semibold">Item</th>
                    <th className="py-2 px-2 text-right font-semibold">Paid</th>
                    <th className="py-2 px-2 text-right font-semibold">Online</th>
                    <th className="py-2 pl-2 font-semibold">Diff</th>
                    <th className="py-2 pl-2 font-semibold">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((row, index) => (
                    <tr key={index} className="border-b border-slate-100">
                      <td className="py-2 pr-2 font-medium text-text-primary">{row.name}</td>
                      <td className="py-2 px-2 text-right text-text-secondary">
                        {row.paidPaise == null ? "—" : inrPaise(row.paidPaise)}
                      </td>
                      <td className="py-2 px-2 text-right text-text-secondary">{inrPaise(row.onlinePaise)}</td>
                      <td className="py-2 pl-2 text-right">
                        <span className={cn("font-semibold", row.diffPaise >= 0 ? "text-emerald-600" : "text-orange-600")}>
                          {row.paidPaise == null ? "—" : (row.diffPaise >= 0 ? "+" : "") + inrPaise(row.diffPaise)}
                        </span>
                      </td>
                      <td className="py-2 pl-2 text-xs text-text-tertiary">
                        {row.sourceStore}
                        {row.sourceUrl && (
                          <a href={row.sourceUrl} target="_blank" rel="noreferrer" className="ml-1 text-primary underline hover:no-underline">
                            ↗
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>

          {/* Run Again */}
          <button
            type="button"
            onClick={run}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white py-2 text-sm font-semibold text-text-secondary hover:bg-slate-50 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
            {loading ? "Re-comparing…" : "Run comparison again"}
          </button>
        </div>
      )}
    </section>
  );
}
