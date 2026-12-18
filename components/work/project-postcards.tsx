"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { Project } from "../../content/portfolio";
import { Icon } from "../shared/icon";

// Match the three-column, stacked, and short landscape layouts in projects.css.
const postcardSizes = "(min-width: 540px) and (max-height: 480px) 30vw, (max-width: 520px) 85vw, (max-width: 700px) 440px, (max-width: 1300px) 32vw, 420px";
const detailSizes = "(max-width: 539px) calc(100vw - 56px), (max-width: 620px) and (min-height: 481px) calc(100vw - 56px), (max-width: 992px) 54vw, 505px";

type Selection = { project: Project; trigger: HTMLButtonElement };

function postcardTransform(dialog: HTMLDialogElement, trigger: HTMLButtonElement) {
  const panel = dialog.getBoundingClientRect();
  const card = (trigger.querySelector(".postcard-paper") ?? trigger).getBoundingClientRect();
  const x = card.left + card.width / 2 - (panel.left + panel.width / 2);
  const y = card.top + card.height / 2 - (panel.top + panel.height / 2);
  const scale = Math.min(card.width / panel.width, card.height / panel.height);
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

export function ProjectPostcards({ projects }: { projects: readonly Project[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const flight = useRef<Animation | null>(null);
  const [selection, setSelection] = useState<Selection | null>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selection) return;
    dialog.showModal();
    if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      flight.current = dialog.animate([
        { transform: postcardTransform(dialog, selection.trigger), opacity: 0 },
        { transform: "none", opacity: 1 },
      ], { duration: 420, easing: "cubic-bezier(.2,.75,.23,1)" });
    }
    return () => {
      flight.current?.cancel();
      if (dialog.open) dialog.close();
    };
  }, [selection]);

  function close() {
    const dialog = dialogRef.current;
    if (!dialog?.open || !selection || dialog.hasAttribute("data-closing")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }
    dialog.setAttribute("data-closing", "");
    const { transform, opacity } = getComputedStyle(dialog);
    flight.current?.cancel();
    flight.current = dialog.animate([
      { transform, opacity },
      { transform: postcardTransform(dialog, selection.trigger), opacity: 0 },
    ], { duration: 280, easing: "cubic-bezier(.4,0,.55,1)", fill: "forwards" });
    flight.current.onfinish = () => dialog.close();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
  }

  return (
    <div className="project-postcards">
      <svg className="postcard-trail postcard-trail-wide" viewBox="0 0 1200 440" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M-24 340C168 434 274 342 330 258S438 98 654 154 944 378 1236 242" />
        <path d="M866 96c73-54 169-65 257-39" />
      </svg>
      <svg className="postcard-trail postcard-trail-narrow" viewBox="0 0 320 920" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M2 125c92-82 307-31 307 119S5 383 7 520s321 132 301 290c-7 43-48 65-106 84" />
      </svg>
      <ul className="postcard-grid" aria-label="Selected projects">
        {projects.map((project) => (
          <li className="postcard-slot" key={project.id}>
            <button
              className="postcard"
              data-color={project.color}
              type="button"
              aria-haspopup="dialog"
              onClick={(event) => setSelection({ project, trigger: event.currentTarget })}
            >
              <span className="postcard-paper">
                <span className="postcard-picture">
                  <Image {...project.image} alt="" sizes={postcardSizes} />
                </span>
                <span className="postcard-caption">
                  <span className="postcard-category">{project.category}</span>
                  <strong>{project.name}</strong>
                  <span className="postcard-arrow"><Icon name="diagonal" /></span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        className="project-dialog"
        ref={dialogRef}
        aria-labelledby="project-detail-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={closeOnBackdrop}
        onClose={() => {
          if (dialogRef.current?.open) return;
          flight.current?.cancel();
          dialogRef.current?.removeAttribute("data-closing");
          selection?.trigger.focus({ preventScroll: true });
          setSelection(null);
        }}
      >
        {selection && (
          <article className="project-detail" data-color={selection.project.color}>
            <button type="button" className="project-close" onClick={close} aria-label={`Close ${selection.project.name}`}>
              <Icon name="close" />
            </button>
            <div className="project-detail-picture">
              <Image {...selection.project.image} alt={selection.project.image.alt} sizes={detailSizes} />
            </div>
            <div className="project-detail-copy">
              <p className="postcard-category">{selection.project.category}</p>
              <h3 id="project-detail-title">{selection.project.name}</h3>
              <p>{selection.project.description}</p>
              <div className="project-links">
                {selection.project.links.map(({ label, href }) => (
                  <a href={href} key={href} target="_blank" rel="noreferrer">{label} <Icon name="diagonal" /></a>
                ))}
                {!selection.project.links.length && <span>{selection.project.note ?? "Private project"}</span>}
              </div>
            </div>
          </article>
        )}
      </dialog>

      <noscript>
        <ul className="project-fallback">
          {projects.map((project) => (
            <li key={project.id}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              {project.links.map(({ label, href }) => <a href={href} key={href}>{label}</a>)}
              {!project.links.length && <span>Private project</span>}
            </li>
          ))}
        </ul>
      </noscript>
    </div>
  );
}
