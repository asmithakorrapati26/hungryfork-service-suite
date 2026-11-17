import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, IndianRupee, Receipt, ReceiptText, Search, ShoppingBag, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/pos/EmptyState";
import { PageHeader } from "@/components/pos/PageHeader";
import { StatCard } from "@/components/pos/StatCard";
import { OrderStatusBadge } from "@/components/pos/StatusBadge";
import { VegBadge } from "@/components/pos/VegBadge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatDate, formatDateTime, formatTime } from "@/lib/format";
import { formatINR, GST_RATE, SERVICE_RATE } from "@/lib/pricing";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/orders")({
  head: () => ({
    meta: [
      { title: "Order History — HungryFork POS" },
      { name: "description", content: "Search and review previous HungryFork customer orders, receipts and totals." },
      { property: "og:title", content: "Order History — HungryFork POS" },
      { property: "og:description", content: "Previous customer orders and receipts at HungryFork." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "In progress" },
  { key: "served", label: "Served" },
  { key: "cancelled", label: "Cancelled" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

function OrdersPage() {
  const { state } = usePos();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.orders]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((o) => {
        const matchFilter =
          filter === "all" ||
          (filter === "active" ? ["new", "preparing", "ready"].includes(o.status) : o.status === filter);
        const matchQuery =
          !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || String(o.tableNumber) === q;
        return matchFilter && matchQuery;
      });
  }, [state.orders, filter, query]);

  const groups = useMemo(() => {
    const map = new Map<string, Order[]>();
    for (const o of filtered) {
      const key = formatDate(o.createdAt);
      map.set(key, [...(map.get(key) ?? []), o]);
    }
    return [...map.entries()];
  }, [filtered]);

  const billable = state.orders.filter((o) => o.status !== "cancelled");
  const revenue = billable.reduce((s, o) => s + o.totals.total, 0);

  return (
    <>
      <PageHeader eyebrow="Records" title="Order history" description="Every order taken at HungryFork, newest first. Tap an order to see its receipt." />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard index={0} label="Total orders" value={state.orders.length} icon={ShoppingBag} />
        <StatCard index={1} label="Revenue" value={formatINR(Math.round(revenue))} icon={IndianRupee} tone="success" />
        <StatCard index={2} label="Avg. order" value={formatINR(Math.round(revenue / Math.max(1, billable.length)))} icon={TrendingUp} tone="info" />
        <StatCard index={3} label="Cancelled" value={state.orders.filter((o) => o.status === "cancelled").length} icon={Receipt} tone="destructive" />
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by customer, order ID or table" className="h-11 rounded-xl bg-surface pl-10" />
        </div>
        <div className="scrollbar-none flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
                filter === f.key ? "border-primary bg-gradient-primary text-primary-foreground" : "bg-card hover:border-primary/40",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No orders found" description="Try a different search or filter." />
      ) : (
        <div className="space-y-6">
          {groups.map(([day, orders]) => (
            <section key={day}>
              <h2 className="mb-2 px-1 font-sans text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{day}</h2>
              <div className="overflow-hidden rounded-3xl border bg-card shadow-card">
                {orders.map((o, i) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setSelected(o)}
                    className={cn(
                      "flex w-full animate-fade-up items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-secondary/60 sm:gap-4 sm:px-5",
                      i > 0 && "border-t",
                    )}
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary font-display font-semibold">T{o.tableNumber}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{o.customerName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {o.id} · {formatTime(o.createdAt)} · {o.lines.reduce((n, l) => n + l.quantity, 0)} items
                        <span className="hidden sm:inline"> · {o.waiter}</span>
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} className="hidden sm:inline-flex" />
                    <span className="w-20 text-right font-display font-semibold sm:w-24">{formatINR(Math.round(o.totals.total))}</span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-md rounded-3xl border bg-card" aria-describedby={undefined}>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">Receipt {selected.id}</DialogTitle>
              </DialogHeader>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span className="font-semibold">{selected.customerName}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Table</span><span className="font-semibold">{selected.tableNumber}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Date & time</span><span className="font-semibold">{formatDateTime(selected.createdAt)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Waiter</span><span className="font-semibold">{selected.waiter}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted-foreground">Status</span><OrderStatusBadge status={selected.status} /></div>
              </div>
              <ul className="space-y-2 border-y border-dashed py-3">
                {selected.lines.map((l) => (
                  <li key={l.itemId} className="flex items-center gap-2 text-sm">
                    <VegBadge isVeg={l.isVeg} />
                    <span className="flex-1">{l.quantity} × {l.name}</span>
                    <span className="font-semibold tabular-nums">{formatINR(l.price * l.quantity)}</span>
                  </li>
                ))}
              </ul>
              {selected.notes && <p className="rounded-xl bg-warning/10 px-3 py-2 text-xs text-warning">{selected.notes}</p>}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(selected.totals.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">GST ({GST_RATE * 100}%)</span><span>{formatINR(selected.totals.gst)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Service ({SERVICE_RATE * 100}%)</span><span>{formatINR(selected.totals.service)}</span></div>
                <div className="flex items-baseline justify-between pt-2">
                  <span className="font-semibold">Total</span>
                  <span className="font-display text-2xl font-semibold text-primary">{formatINR(selected.totals.total)}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
