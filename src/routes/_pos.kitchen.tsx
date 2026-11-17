import { createFileRoute } from "@tanstack/react-router";
import { BellRing, Check, ChefHat, Flame, Inbox, MessageSquareText, Timer, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/pos/PageHeader";
import { StatCard } from "@/components/pos/StatCard";
import { VegBadge } from "@/components/pos/VegBadge";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { formatTime, minutesSince } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/kitchen")({
  head: () => ({
    meta: [
      { title: "Kitchen Dashboard — HungryFork POS" },
      { name: "description", content: "Incoming orders and preparation status for the HungryFork kitchen line." },
      { property: "og:title", content: "Kitchen Dashboard — HungryFork POS" },
      { property: "og:description", content: "Live kitchen tickets: new, preparing and ready." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: KitchenPage,
});

const COLUMNS: { status: OrderStatus; title: string; icon: typeof Inbox; accent: string; next?: { status: OrderStatus; label: string } }[] = [
  { status: "new", title: "Incoming", icon: Inbox, accent: "bg-info", next: { status: "preparing", label: "Start cooking" } },
  { status: "preparing", title: "Preparing", icon: Flame, accent: "bg-warning", next: { status: "ready", label: "Mark ready" } },
  { status: "ready", title: "Ready at pass", icon: BellRing, accent: "bg-success", next: { status: "served", label: "Picked up" } },
];

function elapsedLabel(min: number) {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  return h >= 24 ? `${Math.floor(h / 24)}d` : `${h}h ${min % 60}m`;
}

function Ticket({ order, now, next, onAdvance, onCancel, index }: {
  order: Order;
  now: number | null;
  next?: { status: OrderStatus; label: string };
  onAdvance: () => void;
  onCancel: () => void;
  index: number;
}) {
  const mins = now ? minutesSince(order.createdAt, now) : 0;
  const late = order.status !== "ready" && mins >= 20;
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <article
      className={cn(
        "animate-fade-up overflow-hidden rounded-3xl border bg-card shadow-card transition hover:border-primary/40",
        late && "border-destructive/50",
      )}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center justify-between gap-2 border-b border-dashed bg-surface px-4 py-3">
        <div>
          <p className="font-display text-xl font-semibold">Table {order.tableNumber}</p>
          <p className="text-xs text-muted-foreground">{order.id} · {order.customerName}</p>
        </div>
        <div className="text-right">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums",
              late ? "bg-destructive/15 text-destructive" : "bg-secondary text-foreground",
            )}
          >
            <Timer className="size-3.5" /> {now ? elapsedLabel(mins) : "--"}
          </span>
          <p className="mt-1 text-[11px] text-muted-foreground">{formatTime(order.createdAt)}</p>
        </div>
      </div>
      <ul className="space-y-2 px-4 py-3">
        {order.lines.map((l) => (
          <li key={l.itemId} className="flex items-center gap-2.5 text-sm">
            <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-primary/15 px-1.5 text-xs font-bold text-primary">{l.quantity}×</span>
            <VegBadge isVeg={l.isVeg} />
            <span className="font-medium">{l.name}</span>
          </li>
        ))}
      </ul>
      {order.notes && (
        <p className="mx-4 mb-3 flex items-start gap-2 rounded-xl bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
          <MessageSquareText className="mt-0.5 size-3.5 shrink-0" /> {order.notes}
        </p>
      )}
      <div className="flex items-center gap-2 border-t px-4 py-3">
        <span className="text-xs text-muted-foreground">{items} items · {order.waiter}</span>
        <div className="ml-auto flex gap-1.5">
          {order.status === "new" && (
            <Button variant="ghost" size="icon" onClick={onCancel} aria-label="Cancel order">
              <X />
            </Button>
          )}
          {next && (
            <Button size="sm" variant={order.status === "ready" ? "success" : "premium"} onClick={onAdvance}>
              {order.status === "ready" ? <Check /> : <ChefHat />} {next.label}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function KitchenPage() {
  const { state, actions } = usePos();
  const now = useNow(15000);
  const byStatus = (s: OrderStatus) =>
    state.orders.filter((o) => o.status === s).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const active = state.orders.filter((o) => ["new", "preparing", "ready"].includes(o.status));
  const dishes = active.filter((o) => o.status !== "ready").reduce((n, o) => n + o.lines.reduce((m, l) => m + l.quantity, 0), 0);
  const late = now ? active.filter((o) => o.status !== "ready" && minutesSince(o.createdAt, now) >= 20).length : 0;

  return (
    <>
      <PageHeader
        eyebrow="Kitchen display"
        title="Tonight's line"
        description="Tickets move left to right. Tickets older than 20 minutes turn red."
      />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard index={0} label="Incoming" value={byStatus("new").length} icon={Inbox} tone="info" />
        <StatCard index={1} label="On the stove" value={byStatus("preparing").length} icon={Flame} tone="warning" />
        <StatCard index={2} label="Dishes to cook" value={dishes} icon={ChefHat} />
        <StatCard index={3} label="Running late" value={late} icon={Timer} tone="destructive" />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {COLUMNS.map((col) => {
          const orders = byStatus(col.status);
          return (
            <section key={col.status} className="min-w-0 rounded-3xl border bg-surface p-3 sm:p-4">
              <header className="mb-3 flex items-center gap-2 px-1">
                <span className={cn("size-2.5 rounded-full", col.accent)} />
                <col.icon className="size-4 text-muted-foreground" />
                <h2 className="font-sans text-sm font-bold uppercase tracking-wider">{col.title}</h2>
                <span className="ml-auto rounded-full bg-secondary px-2 py-0.5 text-xs font-bold">{orders.length}</span>
              </header>
              <div className="space-y-3">
                {orders.length === 0 && (
                  <p className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">No tickets</p>
                )}
                {orders.map((o, i) => (
                  <Ticket
                    key={o.id}
                    index={i}
                    order={o}
                    now={now}
                    next={col.next}
                    onAdvance={() => {
                      actions.setOrderStatus(o.id, col.next!.status);
                      toast.success(`${o.id} · ${col.next!.label}`);
                    }}
                    onCancel={() => {
                      actions.setOrderStatus(o.id, "cancelled");
                      toast(`${o.id} cancelled`);
                    }}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
