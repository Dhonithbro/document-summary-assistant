import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton-shimmer rounded-lg", className)} />;
}

export function GlassSkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="glass rounded-[var(--radius-glass)] p-6">
      <Skeleton className="mb-4 h-4 w-1/3" />
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className={cn("h-3", i === lines - 1 ? "w-2/3" : "w-full")} />
        ))}
      </div>
    </div>
  );
}

export function PageLoadingState({ label }: { label: string }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 py-24 text-center">
      <div className="relative h-16 w-16">
        <div className="glass-inset absolute inset-0 rounded-full" />
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[var(--accent-indigo)] border-r-[var(--accent-teal)]" />
      </div>
      <p className="font-display text-lg font-medium">{label}</p>
      <div className="w-full max-w-sm space-y-3">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="mx-auto h-3 w-2/3" />
      </div>
    </div>
  );
}
