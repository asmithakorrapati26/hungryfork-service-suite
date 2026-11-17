import { createFileRoute, Link } from "@tanstack/react-router";
import { Armchair, CalendarClock, Check, Sparkles, Users, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/pos/PageHeader";
import { StatCard } from "@/components/pos/StatCard";
import { TABLE_STYLES, TableStatusBadge } from "@/components/pos/StatusBadge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatINR } from "@/lib/pricing";
import type { RestaurantTable, TableArea, TableStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/tables")({
  head: () => ({
    meta: [
      { title: "Tables — HungryFork POS" },
      { name: "description", content: "Live floor plan showing which HungryFork tables are available, occupied, reserved or being cleaned." },
      { property: "og:title", content: "Tables — HungryFork POS" },
      { property: "og:description", content: "Live table availability at HungryFork." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TablesPage,
});

const AREAS: ("All" | TableArea)[] = ["All", "Main Hall", "Terrace", "Private Lounge"];
const STATUSES: TableStatus[] = ["available", "occupied", "reserved", "cleaning"];

function Seats({ count }: { count: number }) {
  const top = Math.ceil(count / 2);
  const bottom = count - top;
  const row = (n: number) => (
    <div className="flex justify-center gap-1.5">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="h-2 w-5 rounded-full bg-muted-foreground/30" />
      ))}
    </div>
  );
  return { top: row(top), bottom: row(bottom) };
}

function TableCard({ table, index }: { table: RestaurantTable; index: number }) {
  const { state, actions } = usePos();
  const style = TABLE_STYLES[table.status];
  const order = table.orderId ? state.orders.find((o) => o.id === table.orderId) : undefined;
  const seats = Seats({ count: table.seats });

  const setStatus = (s: TableStatus) => {
    actions.setTableStatus(table.number, s);
    toast.success(`Table ${table.number} marked ${TABLE_STYLES[s].label.toLowerCase()}`);
  };

  return (
    <article
      className="group flex animate-fade-up flex-col rounded-3xl border bg-card p-4 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="flex items-center justify-between">
        <TableStatusBadge status={table.status} />
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
          <Users className="size-3.5" /> {table.seats}
        </span>
      </div>

      <div className="my-4 space-y-2">
        {seats.top}
        <div
          className={cn(
            "mx-auto grid h-20 place-items-center rounded-2xl border-2 bg-surface transition-colors",
            table.seats >= 8 ? "w-full" : table.seats >= 6 ? "w-4/5" : "w-3/5",
            style.ring,
            table.status === "occupied" && "animate-pulse-ring",
          )}
        >
          <span className="font-display text-3xl font-semibold">{table.number}</span>
        </div>
        {seats.bottom}
      </div>

      <div className="min-h-10 text-sm">
        {table.status === "occupied" && order ? (
          <>
            <p className="truncate font-semibold">{order.customerName}</p>
            <p className="text-xs text-muted-foreground">{order.id} · {formatINR(Math.round(order.totals.total))}</p>
          </>
        ) : table.status === "reserved" ? (
          <p className="flex items-center gap-1.5 text-xs text-info"><CalendarClock className="size-3.5" /> {table.reservedFor}</p>
        ) : table.status === "cleaning" ? (
          <p className="flex items-center gap-1.5 text-xs text-warning"><Sparkles className="size-3.5" /> Being reset</p>
        ) : (
          <p className="text-xs text-muted-foreground">{table.area} · ready for guests</p>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        {table.status === "available" || table.status === "reserved" ? (
          <Button asChild size="sm" variant="soft" className="flex-1">
            <Link to="/waiter"><UtensilsCrossed /> Take order</Link>
          </Button>
        ) : table.status === "cleaning" ? (
          <Button size="sm" variant="success" className="flex-1" onClick={() => setStatus("available")}>
            <Check /> Ready
          </Button>
        ) : (
          <Button asChild size="sm" variant="secondary" className="flex-1">
            <Link to="/orders">View orders</Link>
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="secondary">Status</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Table {table.number}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {STATUSES.filter((s) => s !== table.status && s !== "occupied").map((s) => (
              <DropdownMenuItem key={s} onClick={() => setStatus(s)}>
                <span className={cn("size-2 rounded-full", TABLE_STYLES[s].dot)} /> Mark {TABLE_STYLES[s].label.toLowerCase()}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  );
}

function TablesPage() {
  const { state } = usePos();
  const [area, setArea] = useState<"All" | TableArea>("All");
  const tables = state.tables.filter((t) => area === "All" || t.area === area);
  const count = (s: TableStatus) => state.tables.filter((t) => t.status === s).length;
  const seatsFree = state.tables.filter((t) => t.status === "available").reduce((n, t) => n + t.seats, 0);

  return (
    <>
      <PageHeader eyebrow="Floor plan" title="Tables" description={`${seatsFree} seats free right now across ${state.tables.length} tables.`} />
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard index={0} label="Available" value={count("available")} icon={Armchair} tone="success" />
        <StatCard index={1} label="Occupied" value={count("occupied")} icon={UtensilsCrossed} />
        <StatCard index={2} label="Reserved" value={count("reserved")} icon={CalendarClock} tone="info" />
        <StatCard index={3} label="Cleaning" value={count("cleaning")} icon={Sparkles} tone="warning" />
      </div>

      <div className="scrollbar-none mb-5 flex gap-2 overflow-x-auto">
        {AREAS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setArea(a)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
              area === a ? "border-primary bg-gradient-primary text-primary-foreground" : "bg-card hover:border-primary/40",
            )}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {tables.map((t, i) => (
          <TableCard key={t.number} table={t} index={i} />
        ))}
      </div>
    </>
  );
}
