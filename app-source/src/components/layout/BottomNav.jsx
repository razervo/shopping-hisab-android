import { Link } from "@tanstack/react-router";
import { BarChart3, History, Home, ShoppingBag, Package } from "lucide-react";

const items = [
  { to: "/", label: "Home", icon: Home },
  { to: "/plan", label: "Plan", icon: ShoppingBag },
  { to: "/past", label: "Past", icon: Package },
  { to: "/reports", label: "Summary", icon: BarChart3 },
];

function NavItem({ to, label, icon: Icon }) {
  return (
    <Link
      to={to}
      className="group flex min-h-[64px] flex-1 flex-col items-center justify-center gap-2 py-2.5 transition-all duration-normal ease-out"
      activeProps={{ className: "text-primary" }}
      activeOptions={{ exact: to === "/" }}
    >
      {({ isActive }) => (
        <>
          <span className="relative flex items-center justify-center">
            <Icon
              className="h-6 w-6 transition-all duration-normal ease-out"
              strokeWidth={isActive ? 3 : 2}
              style={{ transform: isActive ? 'scale(1.1)' : 'scale(1)' }}
            />
            {isActive && (
              <span className="absolute inset-0 bg-primary/10 rounded-full blur-xl opacity-50 animate-pulse" />
            )}
          </span>
          <span className="text-[10px] font-bold tracking-wider leading-tight transition-colors duration-normal">
            {label}
          </span>
        </>
      )}
    </Link>
  );
}

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-border bg-white/95 shadow-[0_-6px_24px_-18px_rgba(15,23,42,0.2)] backdrop-blur-md" aria-label="Main navigation">
      <div className="mx-auto flex max-w-2xl items-stretch px-3 pb-[max(env(safe-area-inset-bottom),8px)]">
        <div className="w-full bg-white border border-border rounded-3xl shadow-xl p-1.5">
          <div className="flex items-stretch">
            {items.map(item => <NavItem key={item.to} {...item} />)}
          </div>
        </div>
      </div>
    </nav>
  );
}
