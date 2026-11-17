import { format } from "date-fns";
import { useNow } from "@/hooks/use-now";

export function LiveClock({ pattern = "EEE, dd MMM · hh:mm:ss a", className }: { pattern?: string; className?: string }) {
  const now = useNow();
  return <span className={className}>{now ? format(now, pattern) : "\u00a0"}</span>;
}
