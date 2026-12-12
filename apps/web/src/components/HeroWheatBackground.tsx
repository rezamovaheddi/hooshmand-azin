"use client";

import { useEffect, useRef } from "react";

export default function HeroWheatBackground({ src }: { src: string }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const hero = element.parentElement;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
      element.style.transform = `translateY(-${reducedMotion.matches ? 0 : progress * 12}%)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reducedMotion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div ref={layer} className="absolute inset-x-0 top-[-10%] h-[128%]">
        <img
          src={src}
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-[57%_55%] sm:object-[50%_55%]"
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>
    </div>
  );
}
