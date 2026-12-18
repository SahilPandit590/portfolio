"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { portrait } from "../../content/portfolio";

const LEG_DURATION_MS = 3800;
const KICK_END = 0.16;
const GLIDE_END = 0.84;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function HeroCharacter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const frame = frameRef.current;
    if (!container || !frame) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let rafId = 0;
    let startTime = 0;
    let pausedAt = 0;
    let pausedTotal = 0;
    let sX = -180;
    let lX = 180;
    let lastX = 0;
    let lastLeg = -1;
    let kickedThisLeg = false;
    let swappedThisLeg = false;
    let kickTimeout: number | null = null;

    function getLetters() {
      const hero = container?.closest(".hero");
      const letters = hero?.querySelectorAll<HTMLElement>(".hero-letter");
      return { hero, first: letters?.[0], last: letters?.[letters.length - 1] };
    }

    function measureBounds() {
      const { hero, first, last } = getLetters();
      if (!hero || !first || !last || first === last) return;

      const heroRect = hero.getBoundingClientRect();
      const firstRect = first.getBoundingClientRect();
      const lastRect = last.getBoundingClientRect();
      const heroCenter = heroRect.left + heroRect.width / 2;

      sX = firstRect.left + firstRect.width / 2 - heroCenter;
      lX = lastRect.left + lastRect.width / 2 - heroCenter;
    }

    function triggerLetterKick(letter: HTMLElement | undefined, dir: "left" | "right") {
      if (!letter) return;
      letter.setAttribute("data-kick", dir);
      if (kickTimeout) window.clearTimeout(kickTimeout);
      kickTimeout = window.setTimeout(() => {
        letter.removeAttribute("data-kick");
      }, 340);
    }

    function clearMotion() {
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (kickTimeout) window.clearTimeout(kickTimeout);
      frame?.style.removeProperty("transform");
      container?.removeAttribute("data-pose");
      const { first, last } = getLetters();
      first?.removeAttribute("data-kick");
      last?.removeAttribute("data-kick");
    }

    function tick(now: number) {
      rafId = 0;
      if (!frame || !container) return;

      if (!motion.matches) {
        clearMotion();
        return;
      }

      const inFlight = container.hasAttribute("data-in-flight") || window.scrollY > 2;
      if (inFlight) {
        if (!pausedAt) pausedAt = now;
        frame.style.transform = `translate3d(${lastX.toFixed(2)}px, 0px, 0)`;
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (!startTime) startTime = now;
      if (pausedAt) {
        pausedTotal += now - pausedAt;
        pausedAt = 0;
      }

      const elapsed = now - startTime - pausedTotal;
      const legIndex = Math.floor(elapsed / LEG_DURATION_MS);
      const legProgress = (elapsed % LEG_DURATION_MS) / LEG_DURATION_MS;
      const goingToL = legIndex % 2 === 0;

      if (legIndex !== lastLeg) {
        lastLeg = legIndex;
        kickedThisLeg = false;
        swappedThisLeg = false;
        container.setAttribute("data-pose", goingToL ? "primary" : "alt");
      }

      const fromX = goingToL ? sX : lX;
      const toX = goingToL ? lX : sX;
      const dir = goingToL ? 1 : -1;

      let x = fromX;
      let y = 0;
      let tilt = 0;
      let scaleX = 1;
      let scaleY = 1;

      if (legProgress < KICK_END) {
        // Kick off against S (going right) or L (going left).
        const t = legProgress / KICK_END;
        if (t < 0.45) {
          const wind = t / 0.45;
          x = fromX - dir * 12 * wind;
          y = -3 * wind;
          tilt = -dir * 7 * wind;
          scaleX = 1 - 0.03 * wind;
          scaleY = 1 + 0.03 * wind;
        } else {
          if (!kickedThisLeg) {
            kickedThisLeg = true;
            const { first, last } = getLetters();
            triggerLetterKick(goingToL ? first : last, goingToL ? "left" : "right");
          }
          const push = (t - 0.45) / 0.55;
          x = fromX + dir * mix(-12, 16, push);
          y = -3 * (1 - push);
          tilt = dir * mix(-7, 5, push);
        }
      } else if (legProgress < GLIDE_END) {
        // Linear glide from S -> L or L -> S.
        const t = (legProgress - KICK_END) / (GLIDE_END - KICK_END);
        x = mix(fromX + dir * 16, toX, t);
        tilt = dir * 3 * (1 - t);
      } else {
        // Arrive at destination and hop into the new seating position.
        const t = (legProgress - GLIDE_END) / (1 - GLIDE_END);
        if (t >= 0.25 && !swappedThisLeg) {
          swappedThisLeg = true;
          container.setAttribute("data-pose", goingToL ? "alt" : "primary");
        }
        x = toX;
        const hop = Math.sin(t * Math.PI);
        y = -14 * hop;
        scaleX = 1 + (t > 0.7 ? 0.04 * (1 - (t - 0.7) / 0.3) : -0.02 * hop);
        scaleY = 1 + (t > 0.7 ? -0.04 * (1 - (t - 0.7) / 0.3) : 0.03 * hop);
      }

      lastX = x;
      frame.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (!motion.matches) {
        clearMotion();
        return;
      }
      measureBounds();
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    const resize = new ResizeObserver(measureBounds);
    const heroEl = container.closest(".hero");
    if (heroEl) resize.observe(heroEl);
    window.addEventListener("resize", measureBounds);
    motion.addEventListener("change", start);
    start();

    return () => {
      cancelAnimationFrame(rafId);
      if (kickTimeout) window.clearTimeout(kickTimeout);
      resize.disconnect();
      window.removeEventListener("resize", measureBounds);
      motion.removeEventListener("change", start);
      clearMotion();
    };
  }, []);

  return (
    <div className="hero-character" ref={containerRef} data-pose="primary">
      <div className="character-frame" ref={frameRef} style={{ aspectRatio: `${portrait.width} / ${portrait.height}` }}>
        <Image
          className="hero-seated-art"
          src={portrait.src}
          alt={portrait.alt}
          width={portrait.width}
          height={portrait.height}
          preload
          unoptimized
          draggable={false}
        />
        <Image
          className="hero-seated-alt"
          src="/images/mascot-seated-alt.webp"
          alt="Chibi cat-girl mascot sitting tucked on the office chair holding a notebook and pen"
          width={portrait.width}
          height={portrait.height}
          loading="eager"
          unoptimized
          draggable={false}
        />
        <Image
          className="hero-empty-chair"
          src="/images/mascot-empty-chair.webp"
          alt=""
          width={580}
          height={775}
          loading="eager"
          unoptimized
          draggable={false}
        />
      </div>
    </div>
  );
}
