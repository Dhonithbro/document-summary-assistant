import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

const glassCardVariants = cva("rounded-[var(--radius-glass)]", {
  variants: {
    variant: {
      default: "glass",
      strong: "glass-strong",
      inset: "glass-inset rounded-[var(--radius-glass-sm)]",
    },
    padding: {
      none: "",
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "md",
  },
});

export interface GlassCardProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof glassCardVariants> {}

export function GlassCard({ className, variant, padding, ...props }: GlassCardProps) {
  return <div className={cn(glassCardVariants({ variant, padding }), className)} {...props} />;
}
