import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SuggestionItem } from "@/types";

const SEVERITY_STYLES: Record<SuggestionItem["severity"], string> = {
  low: "bg-[rgb(100_210_255/0.14)] text-[var(--accent-teal)]",
  medium: "bg-[rgb(255_159_10/0.16)] text-[var(--accent-warning)]",
  high: "bg-[rgb(255_69_58/0.16)] text-[var(--accent-danger)]",
};

interface SuggestionSectionProps {
  icon: LucideIcon;
  title: string;
  items: SuggestionItem[];
}

export function SuggestionSection({ icon: Icon, title, items }: SuggestionSectionProps) {
  return (
    <div className="glass rounded-[var(--radius-glass)] p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2.5 font-display text-sm font-semibold">
          <Icon className="h-4 w-4 text-[var(--accent-indigo)]" strokeWidth={2} />
          {title}
        </h3>
        <span className="glass-inset rounded-full px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No issues found here — nice work.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={index} className="glass-inset rounded-2xl p-4">
              <div className="mb-1 flex items-start justify-between gap-3">
                <p className="text-sm font-medium">{item.title}</p>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                    SEVERITY_STYLES[item.severity]
                  )}
                >
                  {item.severity}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
