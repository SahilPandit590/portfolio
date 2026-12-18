"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { Icon } from "../shared/icon";

export function BackToTop() {
  const stopScroll = useRef<(() => void) | null>(null);

  useEffect(() => () => stopScroll.current?.(), []);

  function scrollToHero(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const hero = document.getElementById("top");
    const distance = window.scrollY;
    if (!hero || distance <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    stopScroll.current?.();

    if (window.location.hash !== "#top") window.history.pushState(null, "", "#top");

    const duration = Math.min(2000, 850 + distance * 0.22);
    const startedAt = performance.now();
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    let frame: number;

    function stop() {
      cancelAnimationFrame(frame);
      controller.abort();
      stopScroll.current = null;
    }

    function step(now: number) {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      window.scrollTo({ top: distance * (1 - eased), behavior: "instant" });
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        stop();
        hero?.focus({ preventScroll: true });
      }
    }

    stopScroll.current = stop;
    window.addEventListener("wheel", stop, options);
    window.addEventListener("pointerdown", stop, options);
    window.addEventListener("keydown", stop, options);
    window.addEventListener("popstate", stop, options);
    frame = requestAnimationFrame(step);
  }

  return <a className="footer-top" href="#top" onClick={scrollToHero}>Back to top <Icon name="up" /></a>;
}
