"use client";

import { motion } from "framer-motion";
import { GraduationCap, Microscope, Users } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";

const USE_CASES = [
  {
    icon: GraduationCap,
    title: "For students",
    description:
      "Turn a dense reading into key points before class, then run your own draft through the writing suggestions before you turn it in.",
  },
  {
    icon: Microscope,
    title: "For researchers",
    description:
      "Get through a stack of papers faster, and keep the extracted keywords and action items on hand for a literature review.",
  },
  {
    icon: Users,
    title: "For teams",
    description:
      "Catch the main ideas and any information gaps in a report before a meeting, without reading the whole thing twice.",
  },
];

export function UseCasesSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading eyebrow="Who it's for" title="Built for anyone with too much to read" align="center" className="mx-auto" />
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {USE_CASES.map((useCase, index) => (
          <motion.div
            key={useCase.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="glass rounded-[var(--radius-glass)] p-7 text-center"
          >
            <div className="glass-inset mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl">
              <useCase.icon className="h-5 w-5 text-[var(--accent-indigo)]" strokeWidth={1.75} />
            </div>
            <h3 className="mb-2 font-display text-base font-semibold">{useCase.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{useCase.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
