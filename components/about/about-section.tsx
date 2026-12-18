import { Icon } from "../shared/icon";
import { SectionTitle } from "../shared/section-title";
import { AboutStatement } from "./about-statement";
import { CodeSketches } from "./code-sketches";

export function AboutSection() {
  return (
    <section className="about wrap" id="about" aria-labelledby="about-title">
      <div className="about-copy">
        <p className="section-label" data-text-reveal="copy">About me</p>
        <SectionTitle id="about-title" lines={[{ text: "A life behind" }, { text: "the ", accent: "keyboard." }]} />
        <div className="about-story">
          <AboutStatement text="I’m Sahil, a Computer Science undergrad building full-stack apps end-to-end and training models from scratch. I ship TypeScript, PostgreSQL, and Docker products, contribute to open-source Python, and practice DSA daily." />
          <CodeSketches />
        </div>
        <a className="inline-link" href="#work">See what I’ve built <Icon name="down" /></a>
      </div>
    </section>
  );
}
