"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

export function OriginalTextPanel({ text }: { text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass rounded-[var(--radius-glass)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-glass)] px-6 py-5 text-left"
      >
        <span className="flex items-center gap-2.5 font-display text-sm font-semibold">
          <FileText className="h-4 w-4 text-[var(--accent-indigo)]" />
          Original extracted text
        </span>
        <ChevronDown
          className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="glass-inset mx-4 mb-4 max-h-96 overflow-y-auto rounded-2xl p-5">
              <p className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-muted-foreground">
                {text}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
