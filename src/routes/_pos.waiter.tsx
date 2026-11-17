import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { isToday } from "date-fns";
import { Armchair, ArrowRight, BellRing, CheckCheck, ClipboardList, IndianRupee, Plus, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/pos/EmptyState";
import { OrderDetailsForm } from "@/components/pos/OrderDetailsForm";
import { PageHeader } from "@/components/pos/PageHeader";
import { StatCard } from "@/components/pos/StatCard";
import { OrderStatusBadge } from "@/components/pos/StatusBadge";
import { VegBadge } from "@/components/pos/VegBadge";
import { Button } from "@/components/ui/button";
import { resolveImage } from "@/data/food-images";
import { useNow } from "@/hooks/use-now";
import { formatTime, minutesSince } from "@/lib/format";
import { formatINR } from "@/lib/pricing";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/waiter")({
  head: () => ({
    meta: [
      { title: "Waiter Dashboard — HungryFork POS" },
      { name: "description", content: "Start new orders with customer name, table and order ID, and track live orders on the floor." },
      { property: "og:title", content: "Waiter Dashboard — HungryFork POS" },
      { property: "og:description", content: "Start orders and track live tables at HungryFork." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WaiterDashboard,
});

function greeting(now: number | null) {
  if (!now) return "Hello";
  const h = new Date(now).getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function WaiterDashboard() {
  const { state, actions } = usePos();
  const navigate = useNavigate();
  const now = useNow(30000);
  const { orders, tables, menu, session } = state;

  const active = orders.filter((o) => ["new", "preparing", "ready"].includes(o.status));
  const ready = active.filter((o) => o.status === "ready");
  const freeTables = tables.filter((t) => t.status === "available").length;
  const todays = orders.filter((o) => o.status !== "cancelled" && isToday(new Date(o.createdAt)));
  const revenue = todays.reduce((s, o) => s + o.totals.total, 0);
  const popular = menu.filter((m) => m.bestseller && m.available).slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="Floor service"
        title={`${greeting(now)}, ${session?.name.split(" ")[0]}`}
        description="Start a new order, then add dishes from the menu and send it to the kitchen."
        actions={
          <Button asChild variant="premium">
            <Link to="/menu">
              <UtensilsCrossed /> Open menu
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard index={0} label="Active orders" value={active.length} hint="New, cooking or ready" icon={ClipboardList} />
        <StatCard index={1} label="Ready to serve" value={ready.length} hint="Waiting at the pass" icon={BellRing} tone="success" />
        <StatCard index={2} label="Free tables" value={`${freeTables}/${tables.length}`} hint="Available right now" icon={Armchair} tone="info" />
        <StatCard index={3} label="Today's sales" value={formatINR(Math.round(revenue))} hint={`${todays.length} orders today`} icon={IndianRupee} tone="warning" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,420px)_1fr]">
        <section className="animate-fade-up rounded-3xl border bg-card p-5 shadow-card sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{state.draft ? "Current order" : "New order"}</h2>
              <p className="text-sm text-muted-foreground">
                {state.draft ? "Add dishes from the menu, then review the cart." : "Customer, table and order details."}
              </p>
            </div>
            <span className="grid size-11 place-items-center rounded-2xl bg-primary/15 text-primary">
              <Plus className="size-5" />
            </span>
          </div>
          <OrderDetailsForm submitLabel="Start order & open menu" onStarted={() => navigate({ to: "/menu" })} />
          {state.draft && (
            <Button asChild variant="premium" size="lg" className="mt-4 w-full">
              <Link to="/menu">
                Add dishes <ArrowRight />
              </Link>
            </Button>
          )}
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Live orders</h2>
            <Link to="/orders" className="text-sm font-semibold text-primary hover:underline">View history</Link>
          </div>
          {active.length === 0 ? (
            <EmptyState icon={CheckCheck} title="All caught up" description="No orders in progress right now." />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {active.map((o, i) => (
                <article
                  key={o.id}
                  className="animate-fade-up rounded-3xl border bg-card p-4 shadow-card transition hover:border-primary/40"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="grid size-12 place-items-center rounded-2xl bg-secondary font-display text-lg font-semibold">
                        T{o.tableNumber}
                      </span>
                      <div>
                        <p className="font-semibold">{o.customerName}</p>
                        <p className="text-xs text-muted-foreground">
                          {o.id} · {formatTime(o.createdAt)}
                          {now && ` · ${minutesSince(o.createdAt, now)} min ago`}
                        </p>
                      </div>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <ul className="mt-3 space-y-1 text-sm">
                    {o.lines.slice(0, 3).map((l) => (
                      <li key={l.itemId} className="flex items-center gap-2">
                        <VegBadge isVeg={l.isVeg} />
                        <span className="truncate">{l.quantity} × {l.name}</span>
                      </li>
                    ))}
                    {o.lines.length > 3 && <li className="text-xs text-muted-foreground">+{o.lines.length - 3} more</li>}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t pt-3">
                    <span className="font-display text-lg font-semibold text-primary">{formatINR(o.totals.total)}</span>
                    {o.status === "ready" && (
                      <Button
                        size="sm"
                        variant="success"
                        onClick={() => {
                          actions.setOrderStatus(o.id, "served");
                          toast.success(`${o.id} served to table ${o.tableNumber}`);
                        }}
                      >
                        <CheckCheck /> Mark served
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-2xl font-semibold">Chef's bestsellers</h2>
        <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          {popular.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                actions.addToCart(m.id);
                toast.success(`${m.name} added to cart`);
              }}
              className="group relative w-48 shrink-0 snap-start overflow-hidden rounded-3xl border text-left shadow-card sm:w-56"
            >
              <img src={resolveImage(m.image)} alt={m.name} loading="lazy" width={816} height={816} className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-card-shade" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <VegBadge isVeg={m.isVeg} />
                <p className="mt-1 font-semibold leading-tight">{m.name}</p>
                <p className="text-sm font-bold text-primary">{formatINR(m.price)}</p>
              </div>
              <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-gradient-primary text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100">
                <Plus className="size-4" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
