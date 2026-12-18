"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "../../content/portfolio";
import { Icon } from "../shared/icon";
import { SectionTitle } from "../shared/section-title";
import { BackToTop } from "./back-to-top";

export function ContactFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const [takingMemo, setTakingMemo] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  function startMemo(autoReleaseMs?: number) {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTakingMemo(true);
    footerRef.current?.setAttribute("data-taking-memo", "");
    if (autoReleaseMs) {
      timerRef.current = window.setTimeout(() => {
        setTakingMemo(false);
        footerRef.current?.removeAttribute("data-taking-memo");
      }, autoReleaseMs);
    }
  }

  function stopMemo() {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setTakingMemo(false);
    footerRef.current?.removeAttribute("data-taking-memo");
  }

  return (
    <footer className="footer" id="contact" ref={footerRef} aria-labelledby="contact-title">
      <div className="sky-backdrop sky-footer" aria-hidden="true">
        <div className="sky-clouds sky-clouds-twilight">
          <span /><span /><span />
        </div>
      </div>
      <div className="wrap">
        <header>
          <p className="section-label" data-text-reveal="copy">Get in touch · {profile.location}</p>
          <SectionTitle id="contact-title" lines={[{ text: "Let’s build" }, { text: "something", accent: ".", className: "footer-underline" }]} />
        </header>
        <div className="fall-landing" aria-hidden="true" hidden>
          <div className="fall-ground" />
          <div className="fall-memo-bubble" data-memo-active={takingMemo || undefined}>
            <span className="fall-memo-icon">
              {takingMemo ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H11v16H4.5A2.5 2.5 0 0 1 2 17.5Z" />
                  <path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H13v16h6.5a2.5 2.5 0 0 0 2.5-2.5Z" />
                </svg>
              )}
            </span>
            <span className="fall-memo-text">
              {takingMemo ? "Taking a memo..." : "Got details? Tell me!"}
            </span>
          </div>
          <svg className="fall-splash" viewBox="0 0 260 60" focusable="false">
            <ellipse cx="130" cy="34" rx="76" ry="11" fill="#120805" opacity="0.52" />
            <ellipse cx="130" cy="33" rx="54" ry="6" fill="#eb8549" opacity="0.22" />
          </svg>
        </div>
        <div className="footer-end">
          <a
            className="footer-email-link"
            href={`mailto:${profile.email}`}
            onMouseEnter={() => startMemo()}
            onMouseLeave={stopMemo}
            onFocus={() => startMemo()}
            onBlur={stopMemo}
            onTouchStart={() => startMemo(2600)}
            onClick={() => startMemo(2600)}
          >
            {profile.email} <Icon name="diagonal" />
          </a>
          <div className="footer-socials">
            <a href={`tel:${profile.phone.replace(/\s+/g, "")}`}>{profile.phone}</a>
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub <Icon name="diagonal" /></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <Icon name="diagonal" /></a>
            <a href={profile.openSourcePr} target="_blank" rel="noreferrer">PR #1615 <Icon name="diagonal" /></a>
          </div>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
