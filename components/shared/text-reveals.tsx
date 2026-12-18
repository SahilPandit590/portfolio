"use client";

import { useEffect } from "react";

export function TextReveals() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const scrollDriven = CSS.supports("(animation-timeline: view()) and (animation-range: entry 0% cover 35%)");

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (target.getAttribute("data-text-reveal") === "replay") {
          target.toggleAttribute("data-text-outside", !isIntersecting);
          continue;
        }
        if (!isIntersecting) continue;
        target.setAttribute("data-text-seen", "");
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -3% 0px" });

    const targets = scrollDriven
      ? '[data-text-reveal="replay"], [data-text-reveal="heading"]'
      : "[data-text-reveal]";
    document.querySelectorAll(targets).forEach((element) => {
      if (element.getAttribute("data-text-reveal") === "heading" && element.getBoundingClientRect().top >= window.innerHeight) {
        element.setAttribute("data-heading-pending", "");
      }
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
