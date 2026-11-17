import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  primary: "bg-primary/15 text-primary",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  info: "bg-info/15 text-info",
  destructive: "bg-destructive/15 text-destructive",
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof TONES;
  index?: number;
}

export function StatCard({ label, value, hint, icon: Icon, tone = "primary", index = 0 }: StatCardProps) {
  return (
    <div
      className="animate-fade-up rounded-3xl border bg-card p-4 shadow-card transition-colors hover:border-primary/30 sm:p-5"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 truncate font-display text-2xl font-semibold sm:text-3xl">{value}</p>
        </div>
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", TONES[tone])}>
          <Icon className="size-5" />
        </span>
      </div>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
