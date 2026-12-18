import { Fragment, type CSSProperties } from "react";

type TitleLine = {
  text: string;
  accent?: string;
  className?: string;
};

export function SectionTitle({ id, lines }: { id: string; lines: TitleLine[] }) {
  const lineTexts = lines.map(({ text, accent = "" }) => text + accent);

  return (
    <h2 id={id} data-text-reveal="heading" aria-label={lineTexts.join(" ")}>
      {lines.map(({ text, className }, lineIndex) => {
        const lineStart = lineTexts.slice(0, lineIndex).reduce((offset, line) => offset + line.length + 1, 0);
        const words = Array.from(lineTexts[lineIndex].matchAll(/\S+/g));

        return (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            <span className={className} aria-hidden="true">
              {words.map((word, wordIndex) => (
                <Fragment key={wordIndex}>
                  {wordIndex > 0 && " "}
                  <span className="heading-word">
                    {Array.from(word[0].matchAll(/./gu), (letter) => {
                      const offset = word.index + letter.index;

                      return (
                        <span
                          className={offset >= text.length ? "heading-letter heading-accent" : "heading-letter"}
                          style={{ "--letter-index": lineStart + offset } as CSSProperties}
                          key={offset}
                        >
                          {letter[0]}
                        </span>
                      );
                    })}
                  </span>
                </Fragment>
              ))}
            </span>
          </Fragment>
        );
      })}
    </h2>
  );
}
