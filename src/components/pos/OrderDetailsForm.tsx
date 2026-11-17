import { CalendarClock, Hash, Pencil, Receipt, User, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDateTime } from "@/lib/format";
import { nextOrderId, usePos } from "@/store/pos-store";
import { LiveClock } from "./LiveClock";
import { TableStatusBadge } from "./StatusBadge";

interface OrderDetailsFormProps {
  onStarted?: () => void;
  submitLabel?: string;
}

function InfoTile({ icon: Icon, label, children }: { icon: typeof Hash; label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-surface p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3.5 text-primary" /> {label}
      </p>
      <div className="mt-1 truncate text-sm font-semibold">{children}</div>
    </div>
  );
}

export function OrderDetailsForm({ onStarted, submitLabel = "Start order" }: OrderDetailsFormProps) {
  const { state, actions } = usePos();
  const { draft, tables, orders } = state;
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(draft?.customerName ?? "");
  const [table, setTable] = useState(draft ? String(draft.tableNumber) : "");
  const [error, setError] = useState<string | null>(null);

  const orderId = draft?.id ?? nextOrderId(orders);
  const selectable = tables.filter(
    (t) => t.status === "available" || t.status === "reserved" || t.number === draft?.tableNumber,
  );

  if (draft && !editing) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <InfoTile icon={Hash} label="Order ID">{draft.id}</InfoTile>
          <InfoTile icon={CalendarClock} label="Started">{formatDateTime(draft.startedAt)}</InfoTile>
          <InfoTile icon={User} label="Customer">{draft.customerName}</InfoTile>
          <InfoTile icon={Receipt} label="Table">Table {draft.tableNumber}</InfoTile>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
            <Pencil /> Edit details
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { actions.clearDraft(); setName(""); setTable(""); }}>
            <X /> Cancel order
          </Button>
        </div>
      </div>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Enter the customer's name.");
    if (!table) return setError("Choose a table.");
    setError(null);
    actions.startDraft(name, Number(table));
    setEditing(false);
    onStarted?.();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <InfoTile icon={Hash} label="Order ID">{orderId}</InfoTile>
        <InfoTile icon={CalendarClock} label="Date & time">
          <LiveClock pattern="dd MMM, hh:mm a" />
        </InfoTile>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="customer">Customer name</Label>
        <Input
          id="customer"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Ananya Rao"
          className="h-11 rounded-xl bg-surface"
        />
      </div>
      <div className="space-y-1.5">
        <Label>Table number</Label>
        <Select value={table} onValueChange={setTable}>
          <SelectTrigger className="h-11 rounded-xl bg-surface">
            <SelectValue placeholder="Select a free table" />
          </SelectTrigger>
          <SelectContent>
            {selectable.map((t) => (
              <SelectItem key={t.number} value={String(t.number)}>
                <span className="flex items-center gap-2">
                  Table {t.number} · {t.seats} seats · {t.area}
                  <TableStatusBadge status={t.status} className="py-0 text-[10px]" />
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" variant="premium" size="lg" className="flex-1">
          {editing ? "Save details" : submitLabel}
        </Button>
        {editing && (
          <Button type="button" variant="ghost" size="lg" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
