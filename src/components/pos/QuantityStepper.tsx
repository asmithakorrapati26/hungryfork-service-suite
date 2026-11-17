import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantityStepperProps {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: "sm" | "md";
  className?: string;
}

export function QuantityStepper({ value, onIncrement, onDecrement, size = "md", className }: QuantityStepperProps) {
  const btn = size === "sm" ? "size-7" : "size-9";
  return (
    <div className={cn("inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 p-1", className)}>
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className={cn(btn, "grid place-items-center rounded-full text-primary transition hover:bg-primary/20 active:scale-90")}
      >
        <Minus className="size-4" />
      </button>
      <span key={value} className="min-w-6 animate-pop text-center text-sm font-bold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className={cn(btn, "grid place-items-center rounded-full bg-primary text-primary-foreground transition hover:brightness-110 active:scale-90")}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
