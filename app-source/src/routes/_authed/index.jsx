import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, PlayCircle, ReceiptText, ShoppingBag } from "lucide-react";
import { RecentRecords } from "@/components/dashboard/RecentRecords";
import { useOverview } from "@/components/dashboard/useOverview";
import { inr, inrPaise } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Home · Shopping Hisab" }] }),
  component: HomePage,
});

const formatTripDate = (value) => value
  ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
  : "Date not set";

function HomePage() {
  const { loading, overview } = useOverview();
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
        if (current) setActiveTrips(Array.isArray(result.sessions) ? result.sessions.slice(0, 2) : []);
      })
      .catch(() => {
        if (current) setActiveTrips([]);
      });
    return () => { current = false; };
  }, []);

  return (
    <div className="min-h-full bg-background pb-32 animate-fade-in">
      <section className="mb-6 rounded-2xl border border-border/60 bg-card p-5 sm:p-6 shadow-sm animate-slide-up">
        <span className="badge-primary">YOUR SHOPPING COMPANION</span>
        <h1 className="mt-3 max-w-[19ch] text-[28px] font-extrabold leading-[1.12] tracking-tight text-foreground">
          What are we shopping for today?
        </h1>
        <p className="mt-3 max-w-[34ch] text-[14px] leading-[1.65] text-muted-foreground">
          Make your list, plan a budget and keep track of what you spend—all in one place.
        </p>
      </section>

      {activeTrips.length > 0 ? (
        <section className="mb-6 animate-slide-up">
          <div className="mb-3 px-1">
            <h2 className="text-[15px] font-extrabold text-foreground">Pick up where you left off</h2>
            <p className="mt-0.5 text-[12px] text-muted-foreground">Your unfinished trips are ready to continue.</p>
          </div>
          <div className="space-y-3">
            {activeTrips.map((trip) => (
              <Link
                key={trip.id}
                to="/sessions/$sessionId"
                params={{ sessionId: trip.id }}
                className="card-interactive min-h-[80px] p-4"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <PlayCircle className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-extrabold text-foreground">{trip.name || "Shopping trip"}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{formatTripDate(trip.shopping_date)}</span>
                    <span>·</span>
                    <span>{Number(trip.item_count || 0)} {Number(trip.item_count || 0) === 1 ? "item" : "items"}</span>
                  </span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-[14px] font-extrabold tabular-nums text-foreground">{inrPaise(trip.actual_total_paise)}</span>
                  <span className="mt-1 block text-[11px] font-bold text-primary flex items-center gap-1">Continue <ArrowRight className="h-3.5 w-3.5" /></span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mb-6 animate-slide-up">
        <div className="mb-3 px-1">
          <h2 className="text-[15px] font-extrabold text-foreground">Choose what you need</h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">Start a planned trip or record shopping already completed.</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/sessions"
            className="card-interactive min-h-[156px] flex flex-col items-start justify-between p-5 group"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
              <ShoppingBag className="h-6 w-6" />
            </span>
            <span className="w-full">
              <span className="block text-[14px] font-extrabold text-foreground">Plan a Shopping Trip</span>
              <span className="mt-1 block text-[12px] leading-snug text-muted-foreground">Build a list, estimate and track bills.</span>
            </span>
            <span className="inline-flex items-center gap-1 text-primary font-bold group-hover:gap-2 transition-all">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link
            to="/add/manual"
            className="card-interactive min-h-[156px] flex flex-col items-start justify-between p-5 group"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent group-hover:scale-105 transition-transform">
              <ReceiptText className="h-6 w-6" />
            </span>
            <span className="w-full">
              <span className="block text-[14px] font-extrabold text-foreground">Log Past Purchase</span>
              <span className="mt-1 block text-[12px] leading-snug text-muted-foreground">Quickly save what you already bought.</span>
            </span>
            <span className="inline-flex items-center gap-1 text-accent font-bold group-hover:gap-2 transition-all">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {loading ? (
        <div className="mt-6 h-[96px] animate-pulse rounded-2xl bg-muted animate-pulse-soft" />
      ) : overview ? (
        <section className="mt-6 card-interactive p-4 sm:p-5 animate-slide-up">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ReceiptText className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-muted-foreground">This month's snapshot</p>
              <p className="tnum mt-1 text-[24px] font-extrabold text-foreground">{inr(overview.monthTotal)}</p>
            </div>
            <Link to="/reports" className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-primary hover:text-primary-hover">
              Summary <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      ) : null}

      {overview ? <RecentRecords records={overview.recent} /> : null}
    </div>
  );
}
