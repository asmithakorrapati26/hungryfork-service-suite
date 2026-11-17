import { cn } from "@/lib/utils";

interface VegBadgeProps {
  isVeg: boolean;
  withLabel?: boolean;
  className?: string;
}

/** Indian-standard food mark: green dot for veg, red triangle for non-veg. */
export function VegBadge({ isVeg, withLabel, className }: VegBadgeProps) {
  const label = isVeg ? "Veg" : "Non-veg";
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} title={label} aria-label={label}>
      <span
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-[4px] border-2 bg-cream",
          isVeg ? "border-veg" : "border-nonveg",
        )}
      >
        {isVeg ? (
          <span className="size-2 rounded-full bg-veg" />
        ) : (
          <span className="h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-nonveg" />
        )}
      </span>
      {withLabel && (
        <span className={cn("text-xs font-semibold", isVeg ? "text-veg" : "text-nonveg")}>{label}</span>
      )}
    </span>
  );
}
