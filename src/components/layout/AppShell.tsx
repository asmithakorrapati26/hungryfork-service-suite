import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut, Menu as MenuIcon, MoreHorizontal, ShoppingBag } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/pos/Logo";
import { LiveClock } from "@/components/pos/LiveClock";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { navForRole, ROLE_LABEL, type NavItem } from "@/lib/nav";
import type { Session } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function useActive() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (to: string) => pathname === to || pathname.startsWith(`${to}/`);
}

function NavList({ items, onNavigate, badge }: { items: NavItem[]; onNavigate?: () => void; badge: number }) {
  const isActive = useActive();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = isActive(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            {active && <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-primary" />}
            <item.icon className={cn("size-5 transition-colors", active ? "text-primary" : "group-hover:text-primary")} />
            {item.label}
            {item.to === "/cart" && badge > 0 && (
              <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{badge}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function UserCard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-sidebar-border bg-sidebar-accent/50 p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-primary font-bold text-primary-foreground">
        {initials(session.name)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{session.name}</p>
        <p className="text-xs text-muted-foreground">{ROLE_LABEL[session.role]}</p>
      </div>
      <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Sign out">
        <LogOut />
      </Button>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, actions, cartCount } = usePos();
  const navigate = useNavigate();
  const isActive = useActive();
  const [open, setOpen] = useState(false);
  const session = state.session!;
  const items = navForRole(session.role);
  const canCart = items.some((i) => i.to === "/cart");
  const tabItems = items.length > 5 ? items.slice(0, 4) : items;
  const hasMore = items.length > 5;

  const logout = () => {
    actions.logout();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen lg:pl-72">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex">
        <Link to="/" className="px-2">
          <Logo />
        </Link>
        <p className="mb-2 mt-8 px-4 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Workspace</p>
        <NavList items={items} badge={cartCount} />
        <div className="mt-auto">
          <UserCard session={session} onLogout={logout} />
        </div>
      </aside>

      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <MenuIcon />
          </Button>
          <Link to="/" className="lg:hidden">
            <Logo compact />
          </Link>
          <div className="hidden min-w-0 sm:block">
            <p className="text-xs text-muted-foreground">Signed in as {ROLE_LABEL[session.role]}</p>
            <LiveClock className="text-sm font-semibold tabular-nums" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border bg-surface px-3 py-1.5 text-xs font-semibold md:inline-flex">
              <span className="size-2 animate-pulse rounded-full bg-success" /> Kitchen online
            </span>
            {canCart && (
              <Button asChild variant="secondary" className="relative">
                <Link to="/cart">
                  <ShoppingBag />
                  <span className="hidden sm:inline">Cart</span>
                  {cartCount > 0 && (
                    <span key={cartCount} className="absolute -right-1.5 -top-1.5 grid size-5 animate-pop place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </Button>
            )}
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-primary text-sm font-bold text-primary-foreground lg:hidden">
              {initials(session.name)}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 pb-32 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">{children}</main>

      {/* Mobile / tablet bottom tabs */}
      <nav className="fixed inset-x-3 bottom-3 z-30 flex items-stretch justify-around rounded-3xl border bg-popover/95 p-1.5 shadow-card backdrop-blur-xl lg:hidden">
        {tabItems.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-semibold transition-colors",
                active ? "bg-primary/15 text-primary" : "text-muted-foreground",
              )}
            >
              <item.icon className="size-5" />
              {item.short}
              {item.to === "/cart" && cartCount > 0 && (
                <span className="absolute right-1/4 top-1 size-2 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
        {hasMore && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-semibold text-muted-foreground"
          >
            <MoreHorizontal className="size-5" />
            More
          </button>
        )}
      </nav>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" aria-describedby={undefined} className="flex w-80 flex-col border-sidebar-border bg-sidebar">
          <SheetHeader>
            <SheetTitle asChild>
              <div>
                <Logo />
              </div>
            </SheetTitle>
          </SheetHeader>
          <div className="mt-4 flex-1">
            <NavList items={items} badge={cartCount} onNavigate={() => setOpen(false)} />
          </div>
          <UserCard session={session} onLogout={logout} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
