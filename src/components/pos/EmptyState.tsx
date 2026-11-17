import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex animate-fade-up flex-col items-center justify-center rounded-3xl border border-dashed bg-surface px-6 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary">
        <Icon className="size-7" />
      </span>
      <h3 className="text-xl font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
