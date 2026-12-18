"use client";

import { Fragment, useEffect, useRef } from "react";

const motionPreference = "(prefers-reduced-motion: no-preference)";
const compactViewport = "(max-width: 700px), (pointer: coarse)";

export function AboutStatement({ text }: { text: string }) {
  const statementRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const statement = statementRef.current;
    const story = statement?.parentElement;
    if (!statement || !story || !("IntersectionObserver" in window)) return;

    const letters = statement.querySelectorAll<HTMLElement>(".statement-letter");
    const icons = story.querySelectorAll<HTMLElement>("[data-about-cue]");
    const motion = window.matchMedia(motionPreference);
    let disposed = false;
    let revert: (() => void) | undefined;

    const setup = async () => {
      try {
        const { gsap } = await import("gsap");
        if (disposed) return;

        const media = gsap.matchMedia();
        revert = () => media.revert();
        media.add({ motion: motionPreference, compact: compactViewport }, ({ conditions }) => {
          if (!conditions?.motion) return;
          const styles = getComputedStyle(statement);
          const accent = styles.getPropertyValue("--about-accent").trim();
          const restColor = styles.color;
          // Animate whole words on touch screens to keep scroll-time paint work small.
          const textTargets = conditions.compact ? statement.querySelectorAll(".statement-chunk") : letters;
          const accentMotion = conditions.compact ? {} : {
            scale: 1.12,
            rotation: gsap.utils.wrap([-4, 2, -2, 4, 1, -3, 3]),
            textShadow: `0 0 0.045em ${accent}`,
          };
          const resetMotion = conditions.compact ? {} : { scale: 1, rotation: 0, textShadow: "0 0 0 transparent" };
          const sweep = 1.6;
          const pulse = 0.12;
          const stagger = { amount: sweep, from: "start" } as const;
          const timeline = gsap.timeline({ paused: true });

          timeline
            .fromTo(textTargets, { color: "#666" }, {
              color: accent,
              ...accentMotion,
              duration: pulse,
              ease: "power1.out",
              stagger,
            }, 0)
            .to(textTargets, {
              color: restColor,
              ...resetMotion,
              duration: 0.16,
              ease: "power1.inOut",
              stagger,
            }, pulse);

          const compactText = text.replace(/\s+/g, "");
          for (const icon of icons) {
            const phrase = icon.dataset.aboutCue?.replace(/\s+/g, "");
            if (!phrase) continue;
            const start = compactText.indexOf(phrase);
            if (start < 0 || letters.length < 2) continue;

            const midpoint = start + phrase.length / 2;
            timeline.fromTo(icon, {
              opacity: 0,
              scale: 0.7,
              y: 10,
            }, {
              opacity: 1,
              scale: 1,
              y: 0,
              ease: "back.out(1.7)",
              duration: 0.42,
            }, (midpoint / (letters.length - 1)) * sweep + pulse);
          }

          let entered = false;
          const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
              if (entry.target === story) {
                if (!entry.isIntersecting && entered) {
                  timeline.pause(0);
                  entered = false;
                }
                continue;
              }
              if (entered || entry.intersectionRatio < 0.25) continue;
              entered = true;
              timeline.restart();
            }
          }, { threshold: [0, 0.25] });
          observer.observe(story);
          observer.observe(statement);
          return () => observer.disconnect();
        });
      } catch (error) {
        revert?.();
        console.error("Unable to initialize the About animation", error);
      }
    };

    if (motion.matches) void setup();
    else motion.addEventListener("change", setup, { once: true });
    return () => {
      disposed = true;
      motion.removeEventListener("change", setup);
      revert?.();
    };
  }, [text]);

  return (
    <p className="about-statement" data-text-reveal="copy" ref={statementRef}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="statement-chunk">
              {[...word].map((letter, offset) => <span className="statement-letter" key={offset}>{letter}</span>)}
            </span>
          </Fragment>
        ))}
      </span>
    </p>
  );
}
