import { Clock, Flame, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveImage } from "@/data/food-images";
import { formatINR } from "@/lib/pricing";
import type { MenuItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "./QuantityStepper";
import { VegBadge } from "./VegBadge";

interface FoodCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onChangeQty: (qty: number) => void;
  index?: number;
}

export function FoodCard({ item, quantity, onAdd, onChangeQty, index = 0 }: FoodCardProps) {
  const unavailable = !item.available;
  return (
    <article
      className={cn(
        "group relative flex animate-fade-up flex-col overflow-hidden rounded-3xl border bg-card shadow-card transition-all duration-300",
        unavailable ? "opacity-60" : "hover:-translate-y-1 hover:border-primary/40",
        quantity > 0 && "border-primary/60",
      )}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={resolveImage(item.image)}
          alt={item.name}
          loading="lazy"
          width={816}
          height={612}
          className={cn(
            "size-full object-cover transition-transform duration-700",
            !unavailable && "group-hover:scale-110",
            unavailable && "grayscale",
          )}
        />
        <div className="absolute inset-0 bg-card-shade" />
        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span className="rounded-full bg-background/80 p-1.5 backdrop-blur">
            <VegBadge isVeg={item.isVeg} />
          </span>
          {item.bestseller && (
            <span className="rounded-full bg-gradient-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
              Bestseller
            </span>
          )}
        </div>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/80 px-2 py-1 text-xs font-semibold backdrop-blur">
          <Star className="size-3 fill-primary text-primary" />
          {item.rating.toFixed(1)}
        </span>
        <div className="absolute bottom-3 left-3 flex items-center gap-3 text-xs font-medium text-foreground/90">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" /> {item.prepTime} min
          </span>
          {item.spicy && (
            <span className="inline-flex items-center gap-1 text-primary">
              <Flame className="size-3.5" /> Spicy
            </span>
          )}
        </div>
        {unavailable && (
          <span className="absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 rounded-full border bg-background/90 px-3 py-1 text-xs font-bold uppercase tracking-wider">
            Unavailable
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-semibold leading-tight">{item.name}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span className="font-display text-xl font-semibold text-primary">{formatINR(item.price)}</span>
          {quantity > 0 ? (
            <QuantityStepper
              size="sm"
              value={quantity}
              onIncrement={() => onChangeQty(quantity + 1)}
              onDecrement={() => onChangeQty(quantity - 1)}
            />
          ) : (
            <Button size="sm" variant="premium" onClick={onAdd} disabled={unavailable}>
              <Plus /> Add
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
