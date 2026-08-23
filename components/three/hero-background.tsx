"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useState } from "react";

const HeroScene = dynamic(() => import("./hero-scene").then((mod) => mod.HeroScene), {
  ssr: false,
});

/**
 * Ambient ↔ ordered gradient wash sits behind the Canvas at all times, so
 * there's never a blank flash while the 3D bundle loads. The Canvas itself is
 * skipped entirely for prefers-reduced-motion.
 */
export function HeroBackground() {
  const [motionEnabled, setMotionEnabled] = useState(false);

  // Reduced-motion preference is a browser-only read (no `window` at SSR
  // time), so there's no pure-render way to know it before mount - same
  // unavoidable hydration-flip pattern as the theme toggle.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMotionEnabled(!query.matches);
  }, []);

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 0%, rgb(94 92 230 / 0.16), transparent 65%), radial-gradient(45% 40% at 85% 20%, rgb(100 210 255 / 0.14), transparent 60%), radial-gradient(40% 35% at 10% 30%, rgb(191 90 242 / 0.1), transparent 60%)",
        }}
      />
      {motionEnabled && (
        <Suspense fallback={null}>
          <HeroScene />
        </Suspense>
      )}
    </div>
  );
}
