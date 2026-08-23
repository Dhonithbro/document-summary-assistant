"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GlassButton } from "@/components/ui/glass-button";

export function FinalCtaSection() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="glass-strong relative overflow-hidden rounded-[2rem] px-8 py-14 text-center sm:px-16"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60% 60% at 50% 0%, rgb(94 92 230 / 0.18), transparent 70%)",
          }}
        />
        <div className="relative">
          <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Try it on your next document.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            No account needed — bring your own Gemini API key and you&apos;re reading summaries in
            minutes.
          </p>
          <Link href="/upload" className="mt-8 inline-block">
            <GlassButton size="lg">
              Upload a document
              <ArrowRight className="h-4 w-4" />
            </GlassButton>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
