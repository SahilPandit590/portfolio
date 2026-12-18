import { projects } from "../../content/portfolio";
import { SectionTitle } from "../shared/section-title";
import { ProjectPostcards } from "./project-postcards";

export function WorkSection() {
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <header className="section-heading">
          <SectionTitle id="work-title" lines={[{ text: "Selected work", accent: "." }]} />
          <p data-text-reveal="copy">From full-stack TypeScript &amp; PostgreSQL apps to a PyTorch Transformer.</p>
        </header>
        <ProjectPostcards projects={projects} />
      </div>
    </section>
  );
}
