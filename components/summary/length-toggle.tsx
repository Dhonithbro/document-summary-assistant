"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { SummaryLength } from "@/types";

const OPTIONS: { value: SummaryLength; label: string }[] = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
];

export function LengthToggle({
  value,
  onChange,
}: {
  value: SummaryLength;
  onChange: (value: SummaryLength) => void;
}) {
  return (
    <div className="glass-inset relative inline-flex items-center rounded-full p-1" role="tablist">
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              active ? "text-white" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId="length-toggle-pill"
                className="absolute inset-0 -z-10 rounded-full bg-[linear-gradient(115deg,var(--accent-indigo),var(--accent-violet))]"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
