import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CircleAlert, Citrus, Croissant, CupSoda, Flame, Pizza, Search, Soup, UtensilsCrossed } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/pos/EmptyState";
import { FoodCard } from "@/components/pos/FoodCard";
import { PageHeader } from "@/components/pos/PageHeader";
import { VegBadge } from "@/components/pos/VegBadge";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/pricing";
import { CUISINES, type Cuisine } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePos } from "@/store/pos-store";

export const Route = createFileRoute("/_pos/menu")({
  head: () => ({
    meta: [
      { title: "Food Menu — HungryFork POS" },
      { name: "description", content: "Italian, French, Chinese and Korean dishes plus fresh juices and cool drinks, with veg and non-veg marks." },
      { property: "og:title", content: "Food Menu — HungryFork POS" },
      { property: "og:description", content: "Browse HungryFork's world cuisine menu and add dishes to an order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MenuPage,
});

const CUISINE_ICONS: Record<Cuisine | "All", typeof Pizza> = {
  All: UtensilsCrossed,
  Italian: Pizza,
  French: Croissant,
  Chinese: Soup,
  Korean: Flame,
  Juices: Citrus,
  "Cool Drinks": CupSoda,
};

type DietFilter = "all" | "veg" | "nonveg";

function MenuPage() {
  const { state, actions, qtyById, cartCount, cartTotals } = usePos();
  const [cuisine, setCuisine] = useState<Cuisine | "All">("All");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.menu.filter(
      (m) =>
        (cuisine === "All" || m.cuisine === cuisine) &&
        (diet === "all" || (diet === "veg" ? m.isVeg : !m.isVeg)) &&
        (!q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)),
    );
  }, [state.menu, cuisine, diet, query]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: state.menu.length };
    for (const m of state.menu) c[m.cuisine] = (c[m.cuisine] ?? 0) + 1;
    return c;
  }, [state.menu]);

  return (
    <>
      <PageHeader
        eyebrow="Food menu"
        title="What are we serving?"
        description="Four kitchens, fresh juices and cool drinks. Tap Add to build the order."
      />

      {state.draft ? (
        <div className="mb-5 flex animate-fade-up flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm">
          <span className="font-semibold text-primary">{state.draft.id}</span>
          <span>{state.draft.customerName}</span>
          <span className="text-muted-foreground">Table {state.draft.tableNumber}</span>
        </div>
      ) : (
        <div className="mb-5 flex animate-fade-up flex-wrap items-center gap-3 rounded-2xl border bg-surface px-4 py-3 text-sm">
          <CircleAlert className="size-4 text-warning" />
          <span className="text-muted-foreground">No customer or table yet. You can add them in the cart.</span>
          <Link to="/waiter" className="font-semibold text-primary hover:underline">Start order</Link>
        </div>
      )}

      <div className="sticky top-16 z-10 -mx-4 mb-5 space-y-3 bg-background/85 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dishes, drinks…"
              className="h-11 rounded-xl bg-surface pl-10"
            />
          </div>
          <div className="flex rounded-xl border bg-surface p-1">
            {(["all", "veg", "nonveg"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiet(d)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors sm:flex-none",
                  diet === d ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {d !== "all" && <VegBadge isVeg={d === "veg"} />}
                {d === "all" ? "All" : d === "veg" ? "Veg" : "Non-veg"}
              </button>
            ))}
          </div>
        </div>
        <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {(["All", ...CUISINES] as const).map((c) => {
            const Icon = CUISINE_ICONS[c];
            const active = cuisine === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCuisine(c)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
                  active ? "border-primary bg-gradient-primary text-primary-foreground shadow-glow" : "bg-card hover:border-primary/40",
                )}
              >
                <Icon className="size-4" />
                {c}
                <span className={cn("rounded-full px-1.5 text-xs", active ? "bg-background/20" : "bg-secondary text-muted-foreground")}>
                  {counts[c] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Search} title="Nothing matches" description="Try another cuisine or clear the search." />
      ) : (
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map((item, i) => (
            <FoodCard
              key={`${cuisine}-${diet}-${item.id}`}
              index={i}
              item={item}
              quantity={qtyById[item.id] ?? 0}
              onAdd={() => actions.addToCart(item.id)}
              onChangeQty={(q) => actions.setQty(item.id, q)}
            />
          ))}
        </div>
      )}

      {cartCount > 0 && (
        <div className="fixed inset-x-3 bottom-24 z-20 mx-auto max-w-xl animate-fade-up lg:bottom-6 lg:left-72 lg:right-0">
          <Link
            to="/cart"
            className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-primary px-5 py-3.5 text-primary-foreground shadow-glow transition hover:brightness-110"
          >
            <span className="text-sm font-semibold">
              {cartCount} item{cartCount > 1 ? "s" : ""} · {formatINR(cartTotals.subtotal)}
            </span>
            <span className="flex items-center gap-1 text-sm font-bold">
              View cart <ArrowRight className="size-4" />
            </span>
          </Link>
        </div>
      )}
      {cartCount > 0 && <div className="h-16" />}
    </>
  );
}
