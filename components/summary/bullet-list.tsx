import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface BulletListProps {
  items: string[];
  variant?: "dot" | "check";
  className?: string;
}

export function BulletList({ items, variant = "dot", className }: BulletListProps) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Nothing to show for this document.</p>;
  }

  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed">
          {variant === "check" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-success)]" strokeWidth={2} />
          ) : (
            <Circle
              className="mt-1.5 h-1.5 w-1.5 shrink-0 fill-[var(--accent-indigo)] text-[var(--accent-indigo)]"
            />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
