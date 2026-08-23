import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display font-semibold", className)}>
      <span
        className="relative flex h-7 w-7 items-center justify-center rounded-[0.6rem] bg-[linear-gradient(135deg,var(--accent-indigo),var(--accent-violet))] shadow-[0_4px_14px_-4px_rgb(94_92_230/0.65)]"
        aria-hidden="true"
      >
        <span className="absolute inset-x-[7px] top-[6px] h-[2px] rounded-full bg-white/85" />
        <span className="absolute inset-x-[7px] top-[12px] h-[2px] rounded-full bg-white/70" />
        <span className="absolute inset-x-[7px] top-[18px] h-[2px] w-[9px] rounded-full bg-white/55" />
      </span>
      <span className="text-[15px] tracking-tight">
        Document<span className="text-gradient">Summary</span>
      </span>
    </span>
  );
}
