import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-10 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
        <UtensilsCrossed className="size-5" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-xl font-semibold">
            Hungry<span className="text-primary">Fork</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">Restaurant POS</span>
        </span>
      )}
    </span>
  );
}
