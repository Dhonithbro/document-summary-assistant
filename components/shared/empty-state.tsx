import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { GlassButton } from "@/components/ui/glass-button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}

export function EmptyState({ icon: Icon, title, description, actionHref, actionLabel }: EmptyStateProps) {
  return (
    <div className="glass flex flex-col items-center gap-4 rounded-[var(--radius-glass)] px-6 py-16 text-center">
      <div className="glass-inset flex h-14 w-14 items-center justify-center rounded-2xl">
        <Icon className="h-6 w-6 text-[var(--accent-indigo)]" strokeWidth={1.75} />
      </div>
      <div className="max-w-sm space-y-1.5">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref}>
          <GlassButton size="sm" className="mt-1">
            {actionLabel}
          </GlassButton>
        </Link>
      )}
    </div>
  );
}
