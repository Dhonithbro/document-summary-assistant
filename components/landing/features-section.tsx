"use client";

import { motion } from "framer-motion";
import { FileStack, AlignLeft, ListChecks, SpellCheck, ShieldCheck, Gauge } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";

const FEATURES = [
  {
    icon: FileStack,
    title: "Any format in",
    description: "PDFs are read directly. PNG, JPEG, and WEBP scans are read with on-device OCR.",
  },
  {
    icon: AlignLeft,
    title: "Three summary lengths",
    description: "Get a one-line takeaway, a paragraph, or a full summary — switch anytime.",
  },
  {
    icon: ListChecks,
    title: "Key points, not just prose",
    description: "Main ideas, key points, action items, and keywords are pulled out on their own.",
  },
  {
    icon: SpellCheck,
    title: "Writing feedback",
    description: "Grammar, readability, tone, and formatting reviewed with a plain-language score.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description: "Documents are processed on your own server and never leave it except to reach Gemini.",
  },
  {
    icon: Gauge,
    title: "Built to read fast",
    description: "Gemini 3.7 Flash returns a full summary in well under a minute for most documents.",
  },
];

export function FeaturesSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading
        eyebrow="What it does"
        title="Everything a summary needs, nothing it doesn't"
        description="Built around one document at a time, done properly."
      />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="glass rounded-[var(--radius-glass)] p-6 transition-transform duration-300 hover:-translate-y-1"
          >
            <div className="glass-inset mb-4 flex h-11 w-11 items-center justify-center rounded-2xl">
              <feature.icon className="h-5 w-5 text-[var(--accent-indigo)]" strokeWidth={1.75} />
            </div>
            <h3 className="mb-1.5 font-display text-base font-semibold">{feature.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
