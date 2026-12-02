import { Link } from "@tanstack/react-router";
import { BarChart3, History, Home, ShoppingBag } from "lucide-react";

const items = [
  { to: "/", label: "Home", icon: Home },
  { to: "/sessions", label: "Plan Trip", icon: ShoppingBag },
  { to: "/history", label: "Past Purchase", icon: History },
  { to: "/reports", label: "Summary", icon: BarChart3 },
];

function NavItem({ to, label, icon: Icon }) {
  return (
    <Link
      to={to}
      className="group flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1.5 py-2.5 text-muted-foreground transition-all duration-200"
      activeProps={{ className: "text-primary" }}
      activeOptions={{ exact: to === "/" }}
    >
      {({ isActive }) => (
        <>
          <Icon
            className="h-[24px] w-[24px] transition-all duration-200"
            strokeWidth={isActive ? 2.8 : 2}
            style={{ transform: isActive ? 'scale(1.05)' : 'scale(1)' }}
          />
          <span className="text-[10px] font-bold tracking-wider leading-tight">{label}</span>
        </>
      )}
    </Link>
  );
}

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-white/95 dark:bg-slate-950/95 shadow-[0_-8px_32px_-24px_rgba(15,23,42,0.15)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-2xl items-stretch px-3 pb-[max(env(safe-area-inset-bottom),8px)]">
        {items.map(item => <NavItem key={item.to} {...item} />)}
      </div>
    </nav>
  );
}
