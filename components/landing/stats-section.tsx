"use client";

import { FileType2, AlignLeft, ClipboardCheck, HardDriveUpload } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";

export function StatsSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={FileType2} value={4} label="File formats supported" />
        <StatCard icon={AlignLeft} value={3} label="Summary lengths per document" />
        <StatCard icon={ClipboardCheck} value={5} label="Writing-quality categories checked" />
        <StatCard icon={HardDriveUpload} value={25} suffix=" MB" label="Maximum file size" />
      </div>
    </section>
  );
}
