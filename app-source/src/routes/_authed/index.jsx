import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock, ReceiptText, ShoppingBag, Sparkles, TrendingUp } from "lucide-react";
import { RecentRecords } from "@/components/dashboard/RecentRecords";
import { useOverview } from "@/components/dashboard/useOverview";
import { inr, inrPaise, todayISO, prettyDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Home · Shopping Hisab" }] }),
  component: HomePage,
});

const formatTripDate = (value) => value
  ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
  : "Date not set";

function HomePage() {
  const { loading, overview, reload } = useOverview();
  const [activeTrips, setActiveTrips] = useState([]);

  useEffect(() => {
    let current = true;
    fetch("/api/shopping/sessions?status=open", {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) return { sessions: [] };
        return response.json().catch(() => ({ sessions: [] }));
      })
      .then((result) => {
        if (current) setActiveTrips(Array.isArray(result.sessions) ? result.sessions.slice(0, 3) : []);
      })
      .catch(() => {
        if (current) setActiveTrips([]);
      });
    return () => { current = false; };
  }, []);

  return (
    <div className="min-h-full bg-bg-page pb-safe-nav animate-fade-in">
      {/* Monthly Spend Snapshot */}
      <section className="animate-slide-up">
        <div className="mx-auto max-w-2xl px-4 sm:px-5">
          {loading ? (
            <Card className="card-unified h-28 animate-pulse" />
          ) : overview ? (
            <Link to="/reports" className="card-unified card-interactive p-5 group block">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 group-hover:scale-105 transition-transform">
                    <TrendingUp className="h-7 w-7" />
                    <span className="absolute inset-0 bg-emerald-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                    <p className="font-medium text-text-secondary">This month</p>
                    <p className="tnum mt-1 text-3xl font-extrabold text-text-primary">{inr(overview.monthTotal)}</p>
                    <p className="mt-1 text-sm text-text-tertiary">{overview.entriesMonth} {overview.entriesMonth === 1 ? "entry" : "entries"} · Avg {inr(Math.round(overview.avgPerDay))}/day</p>
                  </div>
                </div>
                <div className="text-right">
                  <Button variant="ghost" size="sm" className="gap-1">
                    View Summary
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>
            </Link>
          ) : (
            <Card className="card-unified p-5 text-center">
              <p className="text-text-secondary">No data yet</p>
              <Button variant="link" size="sm" className="mt-2" onClick={reload}>Retry</Button>
            </Card>
          )}
        </div>
      </section>

      {/* Quick Actions — Primary CTAs */}
      <section className="mt-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <div className="mx-auto max-w-2xl px-4 sm:px-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              to="/plan"
              className="card-unified card-interactive p-5 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent group-hover:from-emerald-500/10 transition-all duration-300" />
              <div className="relative flex items-start gap-4">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="h-7 w-7" strokeWidth={2.2} />
                  <span className="absolute inset-0 bg-emerald-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-text-primary">Plan Shopping</h3>
                  <p className="mt-1 text-sm text-text-secondary">Create a list, estimate cost, shop & track bills</p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-emerald-600 font-semibold group-hover:gap-2.5 transition-all">
                    <ArrowRight className="h-4 w-4" />
                    Start planning
                  </div>
                </div>
              </div>
            </Link>

            <Link
              to="/past"
              className="card-unified card-interactive p-5 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent group-hover:from-amber-500/10 transition-all duration-300" />
              <div className="relative flex items-start gap-4">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 group-hover:scale-110 transition-transform">
                  <ReceiptText className="h-7 w-7" strokeWidth={2.2} />
                  <span className="absolute inset-0 bg-amber-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-text-primary">Log Past Shopping</h3>
                  <p className="mt-1 text-sm text-text-secondary">Record completed purchases with receipt or manual entry</p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-amber-600 font-semibold group-hover:gap-2.5 transition-all">
                    <ArrowRight className="h-4 w-4" />
                    Log purchase
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Active Trips — Continue Where Left Off */}
      {activeTrips.length > 0 && (
        <section className="mt-6 animate-slide-up" style={{ animationDelay: '150ms' }}>
          <div className="mx-auto max-w-2xl px-4 sm:px-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-text-primary">Continue shopping</h2>
                <p className="mt-0.5 text-sm text-text-tertiary">Pick up where you left off</p>
              </div>
              <Link to="/plan" className="text-sm font-semibold text-primary hover:underline">View all</Link>
            </div>
            <div className="space-y-2.5">
              {activeTrips.map((trip, index) => (
                <Link
                  key={trip.id}
                  to="/plan/$tripId"
                  params={{ tripId: trip.id }}
                  className="card-unified card-interactive p-4 group block animate-slide-up"
                  style={{ animationDelay: `${200 + index * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 group-hover:scale-105 transition-transform">
                      <Clock className="h-5 w-5" />
                      <span className="absolute inset-0 bg-emerald-600/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-text-primary truncate">{trip.name || "Shopping trip"}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 text-xs text-text-tertiary">
                        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{prettyDate(trip.shopping_date)}</span>
                        <span className="hidden sm:inline">·</span>
                        <span>{Number(trip.item_count || 0)} {Number(trip.item_count || 0) === 1 ? "item" : "items"}</span>
                        <span className="hidden sm:inline">·</span>
                        <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          In progress
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-bold tabular-nums text-text-primary">{inrPaise(trip.actual_total_paise || 0)}</p>
                      <p className="mt-0.5 text-xs font-semibold text-emerald-600 flex items-center gap-1 justify-end">
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                        Continue
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recent Records */}
      {overview && !loading && (
        <section className="mt-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <RecentRecords records={overview.recent} />
        </section>
      )}
    </div>
  );
}
