import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, ChevronRight, Loader2, Plus, RefreshCw, ShoppingBag } from "lucide-react";
import { inrPaise } from "@/lib/format";
import { toast } from "sonner";
import { isValidCalendarDate } from "@/lib/date-validation.js";

export const Route = createFileRoute("/_authed/plan/")({
  head: () => ({ meta: [{ title: "Plan Shopping · Shopping Hisab" }] }),
  component: PlanPage,
});

const localDate = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
};

const prettyDate = (value) => {
  if (!value) return "Date not set";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short", year: "numeric" });
};

function PlanPage() {
  const navigate = useNavigate();
  const createSessionKeyRef = useRef(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [date, setDate] = useState(localDate);
  const [showCreate, setShowCreate] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/shopping/sessions", { credentials: "include", cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not load your shopping trips.");
      setSessions(Array.isArray(result.sessions) ? result.sessions : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const createSession = async (e) => {
    e.preventDefault();
    if (creating) return;
    if (!name.trim()) {
      setError("Please enter a trip name.");
      return;
    }
    if (!isValidCalendarDate(date)) {
      setError("Please enter a valid date.");
      return;
    }
    if (createSessionKeyRef.current) return;
    createSessionKeyRef.current = crypto.randomUUID();
    setCreating(true);
    setError("");
    try {
      const response = await fetch("/api/shopping/sessions", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), shopping_date: date, idempotency_key: createSessionKeyRef.current }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not create the trip.");
      setName("");
      setDate(localDate);
      setShowCreate(false);
      loadSessions();
      navigate({ to: "/plan/$tripId", params: { tripId: result.session.id } });
      toast.success("Trip created");
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
      createSessionKeyRef.current = null;
    }
  };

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
            <h1 className="text-[24px] font-extrabold leading-tight tracking-tight">Plan Shopping</h1>
            <p className="mt-1 text-[13.5px] text-muted-foreground">
              Your upcoming and in-progress shopping trips
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-[13px] font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> New Trip
          </button>
        </div>

        {/* Create Trip Form */}
        {showCreate && (
          <form onSubmit={createSession} className="mb-6 animate-slide-down">
            <div className="card-unified p-4 space-y-3">
              <div>
                <label htmlFor="trip-name" className="block text-sm font-semibold text-text-secondary mb-1">
                  Trip name
                </label>
                <input
                  id="trip-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Weekend groceries"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="trip-date" className="block text-sm font-semibold text-text-secondary mb-1">
                  Shopping date
                </label>
                <input
                  id="trip-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); setError(""); }}
                  className="flex-1 rounded-full border border-slate-200 bg-white py-3 text-[13px] font-bold text-text-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 rounded-full bg-primary py-3 text-[13px] font-bold text-primary-foreground disabled:opacity-60"
                >
                  {creating ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Create trip"}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Trips List */}
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="card-unified rounded-[24px] border-dashed border-slate-200 p-8 text-center">
              <ShoppingBag className="h-12 w-12 mx-auto text-slate-300" strokeWidth={1.5} />
              <p className="mt-4 text-lg font-semibold text-text-secondary">No trips yet</p>
              <p className="mt-1 text-sm text-text-tertiary">Create your first shopping plan to get started</p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-bold text-primary-foreground"
              >
                <Plus className="h-4 w-4" /> Create trip
              </button>
            </div>
          ) : (
            sessions.map((session) => (
              <Link
                key={session.id}
                to="/plan/$tripId"
                params={{ tripId: session.id }}
                className="card-unified card-interactive p-4 group block"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-extrabold text-text-primary">{session.name || "Shopping trip"}</p>
                    <p className="mt-1 text-sm text-text-tertiary">{prettyDate(session.shopping_date)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                    session.status === "completed"
                      ? "bg-slate-100 text-text-tertiary"
                      : "bg-amber-50 text-amber-700 border border-amber-200"
                  }`}>
                    {session.status === "completed" ? "Finished" : "In progress"}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                  <div className="flex gap-4 text-sm text-text-tertiary">
                    <span>{Number(session.item_count || 0)} {Number(session.item_count || 0) === 1 ? "item" : "items"}</span>
                    <span>{Number(session.list_count || 0)} {Number(session.list_count || 0) === 1 ? "list" : "lists"}</span>
                  </div>
                  <span className="text-lg font-extrabold tabular-nums text-text-primary">{inrPaise(session.actual_total_paise || 0)}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-primary">{session.status === "completed" ? "View trip summary →" : "Continue shopping →"}</p>
              </Link>
            ))
          )}

          <Link to="/past" className="mt-4 flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white py-3 text-[13px] font-bold text-text-secondary hover:bg-slate-50">
            View past shopping <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
