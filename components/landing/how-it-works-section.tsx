"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/shared/section-heading";

const STEPS = [
  {
    number: "01",
    title: "Upload",
    description:
      "Drop in a PDF or a photo of a document. Images are read right in your browser with OCR; PDFs are parsed on the server.",
  },
  {
    number: "02",
    title: "Distill",
    description:
      "Gemini reads the extracted text and generates short, medium, and long summaries, along with key points and keywords.",
  },
  {
    number: "03",
    title: "Polish",
    description:
      "Switch to Suggestions for a grammar, tone, and readability pass, plus an overall writing-quality score.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeading eyebrow="The process" title="Three steps, start to finish" />
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, index) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="glass relative rounded-[var(--radius-glass)] p-7"
          >
            <span className="font-display text-4xl font-semibold text-gradient">{step.number}</span>
            <h3 className="mt-3 mb-2 font-display text-lg font-semibold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
