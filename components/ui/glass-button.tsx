"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const glassButtonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 ease-out disabled:pointer-events-none disabled:opacity-40 active:scale-[0.97]",
  {
    variants: {
      variant: {
        primary:
          "bg-[linear-gradient(115deg,var(--accent-indigo),var(--accent-violet))] text-white shadow-[0_8px_24px_-8px_rgb(94_92_230/0.55)] hover:shadow-[0_10px_32px_-8px_rgb(94_92_230/0.65)] hover:brightness-[1.06]",
        glass: "glass text-foreground hover:bg-[rgb(var(--surface-rgb)/0.75)]",
        ghost: "text-foreground hover:bg-[rgb(var(--border-rgb)/0.06)]",
        outline:
          "border border-[rgb(var(--border-rgb)/0.14)] text-foreground hover:bg-[rgb(var(--border-rgb)/0.05)]",
        danger: "bg-[var(--accent-danger)] text-white hover:brightness-[1.06]",
      },
      size: {
        sm: "h-9 px-4 text-[13px]",
        md: "h-11 px-6",
        lg: "h-14 px-8 text-base",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface GlassButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof glassButtonVariants> {
  asChild?: boolean;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(glassButtonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
GlassButton.displayName = "GlassButton";
