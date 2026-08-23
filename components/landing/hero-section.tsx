"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { HeroBackground } from "@/components/three/hero-background";
import { GlassButton } from "@/components/ui/glass-button";

export function HeroSection() {
  return (
    <section className="relative flex min-h-[86vh] items-center justify-center overflow-hidden px-4 pb-20 pt-16 sm:pt-24">
      <HeroBackground />

      <div className="relative mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="glass-inset mx-auto mb-7 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground"
        >
          <Sparkles className="h-3 w-3 text-[var(--accent-indigo)]" />
          Powered by Gemini 3.7 Flash
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl"
        >
          Every document, <span className="text-gradient">distilled</span> to what matters.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-6 max-w-xl text-balance text-base text-muted-foreground sm:text-lg"
        >
          Upload a PDF or a scanned image and get a structured summary, key points, and
          writing-quality feedback back in under a minute.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/upload">
            <GlassButton size="lg">
              Upload a document
              <ArrowRight className="h-4 w-4" />
            </GlassButton>
          </Link>
          <a href="#how-it-works">
            <GlassButton variant="outline" size="lg">
              How it works
            </GlassButton>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
