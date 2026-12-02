import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, PlayCircle, ReceiptText, ShoppingBag, Sparkles, TrendingUp, Target } from "lucide-react";
import { RecentRecords } from "@/components/dashboard/RecentRecords";
import { useOverview } from "@/components/dashboard/useOverview";
import { inr, inrPaise } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardMedia } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Home · Shopping Hisab" }] }),
  component: HomePage,
});

const formatTripDate = (value) => value
  ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
  : "Date not set";

const featureCards = [
  {
    icon: Target,
    title: "Smart Lists",
    desc: "AI-powered suggestions & categories",
    color: "emerald",
    href: "/sessions",
  },
  {
    icon: TrendingUp,
    title: "Price Tracking",
    desc: "Compare & save on every trip",
    color: "coral",
    href: "/reports",
  },
  {
    icon: Sparkles,
    title: "Quick Capture",
    desc: "Scan receipts in seconds",
    color: "amber",
    href: "/add/bill",
  },
];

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
    <div className="min-h-full bg-bg-page pb-32 animate-fade-in">
      {/* Hero Section */}
      <section className="relative mb-8 overflow-hidden animate-slide-up">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-coral-500/10" />
        <div className="relative mx-auto max-w-2xl px-4 sm:px-5">
          <div className="glass-strong rounded-3xl p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <span className="badge-primary">NEW: AI Price Estimates</span>
                  <span className="badge-accent">Offline OCR</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-text-primary leading-tight">
                  What are we shopping <span className="bg-gradient-to-r from-emerald-600 to-coral-500 bg-clip-text text-transparent">for today?</span>
                </h1>
                <p className="mt-4 text-lg text-text-secondary max-w-xl leading-relaxed">
                  Plan trips, track budgets, scan receipts — all with a beautiful, fast app that works offline.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button size="lg" variant="gradient-primary" asChild>
                    <Link to="/sessions">
                      <ShoppingBag className="h-5 w-5" />
                      Plan a Trip
                    </Link>
                  </Button>
                  <Button size="lg" variant="glass" asChild>
                    <Link to="/add/manual">
                      <ReceiptText className="h-5 w-5" />
                      Log Purchase
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative hidden lg:block">
                <div className="aspect-square max-w-xs mx-auto">
                  <svg viewBox="0 0 200 200" className="w-full h-full text-emerald-500/20" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="100" cy="100" r="90" strokeDasharray="565" strokeDashoffset="565" className="animate-spin" />
                    <path d="M100 30 L100 70 M100 130 L100 170 M30 100 L70 100 M130 100 L170 100" stroke="currentColor" strokeWidth="2" />
                    <circle cx="100" cy="100" r="50" strokeDasharray="314" strokeDashoffset="100" className="animate-spin reverse" stroke="rgb(237 109 43)" strokeWidth="2" />
                    <path d="M100 60 L100 85 M100 115 L100 140 M60 100 L85 100 M115 100 L140 100" stroke="rgb(237 109 43)" strokeWidth="2" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
        <div className="mx-auto max-w-2xl px-4 sm:px-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-extrabold text-text-primary">Why Shopping Hisab?</h2>
              <p className="mt-1 text-text-secondary">Smart features that make shopping effortless</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {featureCards.map((feature, index) => (
              <Link
                key={feature.title}
                to={feature.href}
                className="card card-glass card-interactive p-5 group text-center animate-slide-up"
                style={{ animationDelay: `${150 + index * 50}ms` }}
              >
                <div className={cn(
                  "mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-normal group-hover:scale-110",
                  feature.color === "emerald" && "bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white",
                  feature.color === "coral" && "bg-coral-100 text-coral-600 group-hover:bg-coral-600 group-hover:text-white",
                  feature.color === "amber" && "bg-amber-100 text-amber-600 group-hover:bg-amber-600 group-hover:text-white",
                )}>
                  <feature.icon className="h-7 w-7" strokeWidth={2} />
                </div>
                <h3 className="font-semibold text-text-primary mb-1">{feature.title}</h3>
                <p className="text-sm text-text-secondary">{feature.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Active Trips */}
      {activeTrips.length > 0 && (
        <section className="mb-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="mx-auto max-w-2xl px-4 sm:px-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-text-primary">Pick up where you left off</h2>
                <p className="mt-1 text-text-secondary">Your unfinished trips are ready to continue</p>
              </div>
            </div>
            <div className="space-y-3">
              {activeTrips.map((trip, index) => (
                <Link
                  key={trip.id}
                  to="/sessions/$sessionId"
                  params={{ sessionId: trip.id }}
                  className="card card-glass card-interactive p-4 group animate-slide-up"
                  style={{ animationDelay: `${250 + index * 50}ms` }}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 group-hover:scale-105 transition-transform">
                      <PlayCircle className="h-6 w-6" />
                      <span className="absolute inset-0 bg-emerald-600/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-text-primary truncate">{trip.name || "Shopping trip"}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 text-sm text-text-tertiary">
                        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{formatTripDate(trip.shopping_date)}</span>
                        <span className="hidden sm:inline">·</span>
                        <span>{Number(trip.item_count || 0)} {Number(trip.item_count || 0) === 1 ? "item" : "items"}</span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-bold tabular-nums text-text-primary">{inrPaise(trip.actual_total_paise)}</p>
                      <p className="mt-0.5 text-sm font-semibold text-emerald-600 flex items-center gap-1 justify-end">
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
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

      {/* Action Cards */}
      <section className="mb-8 animate-slide-up" style={{ animationDelay: '250ms' }}>
        <div className="mx-auto max-w-2xl px-4 sm:px-5">
          <div className="mb-4">
            <h2 className="text-xl font-extrabold text-text-primary">Choose what you need</h2>
            <p className="mt-1 text-text-secondary">Start a planned trip or record shopping already completed</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Link
              to="/sessions"
              className="card card-glass card-interactive p-6 group"
            >
              <div className="flex items-start gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 group-hover:scale-105 transition-transform">
                  <ShoppingBag className="h-8 w-8" />
                  <span className="absolute inset-0 bg-emerald-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-text-primary">Plan a Shopping Trip</h3>
                  <p className="mt-2 text-text-secondary">Build lists, estimate prices, track multiple bills, and compare actual vs estimated.</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-emerald-600 font-semibold group-hover:gap-3 transition-all">
                    <ArrowRight className="h-5 w-5" />
                    Start planning
                  </div>
                </div>
              </div>
            </Link>
            <Link
              to="/add/manual"
              className="card card-glass card-interactive p-6 group"
            >
              <div className="flex items-start gap-4">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-coral-100 text-coral-600 group-hover:scale-105 transition-transform">
                  <ReceiptText className="h-8 w-8" />
                  <span className="absolute inset-0 bg-coral-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-text-primary">Log Past Purchase</h3>
                  <p className="mt-2 text-text-secondary">Quickly save a completed shopping entry with items, prices, and receipt photo.</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-coral-600 font-semibold group-hover:gap-3 transition-all">
                    <ArrowRight className="h-5 w-5" />
                    Log purchase
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Monthly Snapshot */}
      {(loading || overview) && (
        <section className="mb-8 animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="mx-auto max-w-2xl px-4 sm:px-5">
            {loading ? (
              <div className="card card-glass h-32 animate-pulse" />
            ) : overview ? (
              <Link to="/reports" className="card card-glass card-interactive p-5 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 group-hover:scale-105 transition-transform">
                      <ReceiptText className="h-7 w-7" />
                      <span className="absolute inset-0 bg-emerald-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div>
                      <p className="font-medium text-text-secondary">This month's snapshot</p>
                      <p className="tnum mt-1 text-3xl font-extrabold text-text-primary">{inr(overview.monthTotal)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Button variant="ghost" size="sm" className="gap-1">
                      View Summary
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <p className="mt-1 text-xs text-text-tertiary">{overview.recent?.length || 0} recent records</p>
                  </div>
                </div>
              </Link>
            ) : null}
          </div>
        </section>
      )}

      {/* Recent Records */}
      {overview && !loading && (
        <section className="animate-slide-up" style={{ animationDelay: '350ms' }}>
          <RecentRecords records={overview.recent} />
        </section>
      )}
    </div>
  );
}
