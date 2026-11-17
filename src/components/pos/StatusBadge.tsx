import type { OrderStatus, TableStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const ORDER_STYLES: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-info/15 text-info border-info/30" },
  preparing: { label: "Preparing", cls: "bg-warning/15 text-warning border-warning/30" },
  ready: { label: "Ready", cls: "bg-success/15 text-success border-success/30" },
  served: { label: "Served", cls: "bg-muted text-muted-foreground border-border" },
  cancelled: { label: "Cancelled", cls: "bg-destructive/15 text-destructive border-destructive/30" },
};

export const TABLE_STYLES: Record<TableStatus, { label: string; cls: string; dot: string; ring: string }> = {
  available: { label: "Available", cls: "bg-success/15 text-success border-success/30", dot: "bg-success", ring: "border-success/50" },
  occupied: { label: "Occupied", cls: "bg-primary/15 text-primary border-primary/30", dot: "bg-primary", ring: "border-primary/60" },
  reserved: { label: "Reserved", cls: "bg-info/15 text-info border-info/30", dot: "bg-info", ring: "border-info/50" },
  cleaning: { label: "Cleaning", cls: "bg-warning/15 text-warning border-warning/30", dot: "bg-warning", ring: "border-warning/50" },
};

const base = "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold";

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const s = ORDER_STYLES[status];
  return (
    <span className={cn(base, s.cls, className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
}

export function TableStatusBadge({ status, className }: { status: TableStatus; className?: string }) {
  const s = TABLE_STYLES[status];
  return (
    <span className={cn(base, s.cls, className)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
