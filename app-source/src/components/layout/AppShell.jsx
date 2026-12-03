import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { LogOut, ShoppingBasket, UserRound } from "lucide-react";
import { useEffect } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { useAuth } from "@/lib/AuthContext";
import { authClient } from "@/lib/native-auth-client";

function DrivePermissionCheck({ userId }) {
  useEffect(() => {
    if (!userId) return;
    const attemptKey = `shopping-hisab-drive-consent:${userId}`;

    async function checkDriveAccess() {
      try {
        const response = await fetch("/api/drive/status", { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) return;
        const status = await response.json();
        if (status.connected) {
          await fetch("/api/drive/initialize", { method: "POST", credentials: "same-origin" });
          return;
        }
        if (sessionStorage.getItem(attemptKey)) return;

        // Ask only after the signed-in session exists. Mark the attempt only
        // when Better Auth returns a real authorization URL, so transient
        // errors do not permanently suppress the next login attempt.
        const result = await authClient.linkSocial({
          provider: "google",
          scopes: ["openid", "email", "profile", "https://www.googleapis.com/auth/drive.file"],
          callbackURL: window.location.pathname + window.location.search,
          errorCallbackURL: window.location.pathname + window.location.search,
          additionalParams: { access_type: "offline", prompt: "consent" },
        });
        if (result?.error) throw new Error(result.error.message || "Google Drive permission was not granted.");
        if (result?.data?.url) {
          sessionStorage.setItem(attemptKey, "started");
          window.location.assign(result.data.url);
        }
      } catch (error) {
        console.warn("Google Drive permission check failed:", error);
      }
    }

    checkDriveAccess();
  }, [userId]);

  return null;
}

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const profileComplete =
    String(user?.display_name || user?.displayName || "").trim().length > 0 &&
    /^\d{6}$/.test(String(user?.postal_code || user?.postalCode || "").trim()) &&
    String(user?.preferred_market || user?.preferredMarket || "").trim().length > 0;
  const firstName = (user?.display_name || user?.full_name || "").trim().split(" ")[0];

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-bg-page">
      {profileComplete ? <DrivePermissionCheck userId={user?.id} /> : null}
      <header className="sticky top-0 z-navbar bg-white border-b border-slate-200 shadow-sm">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4 sm:px-5">
          <Link to="/" className="flex items-center gap-3 group">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary shadow-elevation-primary-1 group-hover:shadow-elevation-primary-2 group-hover:-translate-y-0.5 transition-all duration-normal ease-out">
              <ShoppingBasket className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <span className="leading-tight hidden sm:block">
              <span className="block text-lg font-extrabold tracking-tight text-text-primary">Shopping Hisab</span>
              <span className="block text-xs font-medium text-text-tertiary">
                Your shopping companion
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {firstName && (
              <span className="hidden sm:block text-sm font-semibold text-text-secondary px-3 py-1.5 rounded-full bg-slate-100">
                {firstName}
              </span>
            )}
            <Link
              to="/profile"
              aria-label="Open your profile"
              className="icon-button touch-target-md"
              title="Profile"
            >
              <UserRound className="h-5 w-5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="icon-button touch-target-md"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-5">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      {profileComplete ? <BottomNav /> : null}
    </div>
  );
}
