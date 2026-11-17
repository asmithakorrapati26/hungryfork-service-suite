import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChefHat, ShoppingBag, Trash2, UtensilsCrossed } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/pos/EmptyState";
import { OrderDetailsForm } from "@/components/pos/OrderDetailsForm";
import { PageHeader } from "@/components/pos/PageHeader";
import { QuantityStepper } from "@/components/pos/QuantityStepper";
import { VegBadge } from "@/components/pos/VegBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { resolveImage } from "@/data/food-images";
import { formatINR, GST_RATE, SERVICE_RATE } from "@/lib/pricing";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/cart")({
  head: () => ({
    meta: [
      { title: "Cart — HungryFork POS" },
      { name: "description", content: "Review dishes, change quantities, see GST and service charge, and send the order to the kitchen." },
      { property: "og:title", content: "Cart — HungryFork POS" },
      { property: "og:description", content: "Review the order and send it to the HungryFork kitchen." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex items-baseline justify-between pt-3" : "flex items-center justify-between text-sm"}>
      <span className={strong ? "text-base font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={strong ? "font-display text-3xl font-semibold text-primary" : "font-semibold tabular-nums"}>{value}</span>
    </div>
  );
}

function CartPage() {
  const { state, actions, cartLines, cartTotals, cartCount } = usePos();
  const navigate = useNavigate();
  const [notes, setNotes] = useState("");

  const placeOrder = () => {
    if (!state.draft) {
      toast.error("Add the customer name and table first.");
      return;
    }
    const id = state.draft.id;
    const table = state.draft.tableNumber;
    actions.placeOrder(notes);
    setNotes("");
    toast.success(`Order ${id} sent to the kitchen`, { description: `Table ${table} · ${formatINR(cartTotals.total)}` });
    navigate({ to: "/waiter" });
  };

  if (cartLines.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Cart" title="Your cart" />
        <EmptyState
          icon={ShoppingBag}
          title="The cart is empty"
          description="Add dishes and drinks from the menu to build an order."
          action={
            <Button asChild variant="premium">
              <Link to="/menu"><UtensilsCrossed /> Browse menu</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Cart"
        title="Review order"
        description={`${cartCount} item${cartCount > 1 ? "s" : ""} ready to send.`}
        actions={
          <>
            <Button asChild variant="secondary">
              <Link to="/menu"><UtensilsCrossed /> Add more</Link>
            </Button>
            <Button variant="ghost" onClick={actions.clearCart}>
              <Trash2 /> Clear
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,420px)]">
        <section className="space-y-3">
          {cartLines.map(({ item, quantity }, i) => (
            <article
              key={item.id}
              className="flex animate-fade-up gap-3 rounded-3xl border bg-card p-3 shadow-card sm:gap-4 sm:p-4"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <img src={resolveImage(item.image)} alt={item.name} loading="lazy" width={816} height={816} className="size-20 shrink-0 rounded-2xl object-cover sm:size-24" />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <VegBadge isVeg={item.isVeg} />
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.cuisine}</span>
                    </div>
                    <h3 className="mt-1 truncate text-base font-semibold sm:text-lg">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">{formatINR(item.price)} each</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => actions.removeFromCart(item.id)} aria-label={`Remove ${item.name}`}>
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <QuantityStepper
                    size="sm"
                    value={quantity}
                    onIncrement={() => actions.setQty(item.id, quantity + 1)}
                    onDecrement={() => actions.setQty(item.id, quantity - 1)}
                  />
                  <span className="font-display text-lg font-semibold">{formatINR(item.price * quantity)}</span>
                </div>
              </div>
            </article>
          ))}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <section className="animate-fade-up rounded-3xl border bg-card p-5 shadow-card">
            <h2 className="mb-4 text-xl font-semibold">Order details</h2>
            <OrderDetailsForm submitLabel="Save customer & table" />
          </section>

          <section className="animate-fade-up rounded-3xl border bg-card p-5 shadow-card">
            <h2 className="mb-3 text-xl font-semibold">Bill summary</h2>
            <div className="space-y-2.5">
              <Row label="Subtotal" value={formatINR(cartTotals.subtotal)} />
              <Row label={`GST (${GST_RATE * 100}%)`} value={formatINR(cartTotals.gst)} />
              <Row label={`Service charge (${SERVICE_RATE * 100}%)`} value={formatINR(cartTotals.service)} />
              <div className="border-t border-dashed" />
              <Row label="Total" value={formatINR(cartTotals.total)} strong />
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Kitchen notes (allergies, spice level…)"
              className="mt-4 rounded-xl bg-surface"
              rows={2}
            />
            <Button variant="premium" size="lg" className="mt-4 w-full" onClick={placeOrder} disabled={!state.draft}>
              <ChefHat /> Send to kitchen
            </Button>
            {!state.draft && (
              <p className="mt-2 text-center text-xs text-muted-foreground">Save the customer name and table to send this order.</p>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
