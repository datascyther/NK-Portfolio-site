import { useState } from "react";
import {
  engineeringDecisions,
  flagship,
  jouspaceComparison,
  jouspaceTldr,
  pipeline,
  projects,
} from "../data/portfolio";
import GridRails from "./GridRails";
import ProductGallery from "./ProductGallery";
import SlotLink from "./SlotLink";

const sourceUrl = (path: string) => `${flagship.repository}/blob/main/${path}`;

function Architecture() {
  const [stage, setStage] = useState(0);
  const current = pipeline[stage];

  return (
    <div className="architecture-panel">
      <h4>How an AI reflection reaches the screen</h4>
      <div
        className="choice-group"
        role="group"
        aria-label="Stages of an AI reflection request"
      >
        {pipeline.map((item, index) => (
          <button
            type="button"
            key={item.name}
            aria-pressed={stage === index}
            onClick={() => setStage(index)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="architecture-stage" aria-live="polite">
        <p>
          <strong>{current.label}</strong>
        </p>
        <p>{current.detail}</p>
        <p style={{ marginTop: "10px" }}>
          <a
            href={sourceUrl(current.path)}
            target="_blank"
            rel="noreferrer"
            className="decision-source"
          >
            <code>{current.path}</code> ↗
          </a>
        </p>
      </div>
    </div>
  );
}

export default function JouspaceCaseStudy() {
  const project = projects[0];

  return (
    <article className="case-page" aria-labelledby="jouspace-title">
      <GridRails tone="light" />
      <div className="shell">
        <header id="overview" className="case-hero">
          <SlotLink label="← Back to Work" href="/#work" parenthesize={false} />

          <div className="case-hero-grid">
            <div>
              <p className="case-eyebrow">Product case study</p>
              <h1 id="jouspace-title" className="case-title">
                {project.title}
              </h1>
              <p className="case-summary">{project.summary}</p>
            </div>

            <dl className="case-meta-dl">
              <div>
                <dt>Role</dt>
                <dd>{flagship.role}</dd>
              </div>
              <div>
                <dt>Platforms</dt>
                <dd>{flagship.platforms}</dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd>{project.period}</dd>
              </div>
            </dl>
          </div>

          <div className="case-cover-grid">
            {(["Home", "Journal"] as const).map((name) => (
              <img
                key={name}
                src={flagship.screenshots[name].image}
                width="1400"
                height="1400"
                alt={flagship.screenshots[name].alt}
                decoding="async"
              />
            ))}
          </div>
        </header>

        <div className="case-body-layout">
          <nav className="case-index" aria-label="Case study index">
            <p className="case-index-title">Index</p>
            <a href="#cs-tldr">TL;DR</a>
            <a href="#cs-idea">The idea</a>
            <a href="#cs-decisions">Design decisions</a>
            <a href="#cs-screens">Product screens</a>
            <a href="#cs-engineering">Engineering</a>
            <a href="#cs-pipeline">AI pipeline</a>
            <a href="#cs-try">Try Jouspace</a>
          </nav>

          <div className="case-content-col">
            <section id="cs-tldr" className="case-tldr" aria-labelledby="tldr-label">
              <p id="tldr-label" className="case-tldr-label">
                TL;DR
              </p>
              <p>{jouspaceTldr}</p>
            </section>

            <section id="cs-idea" className="case-block" aria-labelledby="idea-title">
              <h2 id="idea-title">The idea</h2>
              <h3>A way back to earlier thoughts.</h3>
              <p>
                Journals make it easy to capture a moment. The harder part is
                finding that thought again when it matters. I built Jouspace to
                surface related entries and let people choose which ones to
                bring into an AI reflection.
              </p>
              <p>
                I developed the product end to end for web and Android—from the
                writing experience and local-first storage through optional
                cloud sync and streamed AI reflections.
              </p>

              <ul className="skill-tags" style={{ marginTop: "20px" }} aria-label="Technology stack">
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </section>

            <section
              id="cs-decisions"
              className="case-block"
              aria-labelledby="decisions-title"
            >
              <h2 id="decisions-title">Design &amp; system decisions</h2>
              <h3>Each choice swaps a cloud-first habit for local agency.</h3>
              <div className="comparison-wrap">
                <table className="comparison-table" role="table" aria-label="Jouspace design decisions">
                  <thead role="rowgroup">
                    <tr role="row">
                      <th scope="col" role="columnheader" id="comparison-conventional">Conventional journals</th>
                      <th scope="col" role="columnheader" id="comparison-jouspace">Jouspace does this</th>
                      <th scope="col" role="columnheader" id="comparison-why">Why</th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {jouspaceComparison.map((row) => (
                      <tr key={row.jouspace} role="row">
                        <td role="cell" headers="comparison-conventional">
                          <span aria-hidden="true">Conventional journals</span>{row.conventional}
                        </td>
                        <td role="cell" headers="comparison-jouspace">
                          <span aria-hidden="true">Jouspace does this</span>{row.jouspace}
                        </td>
                        <td role="cell" headers="comparison-why">
                          <span aria-hidden="true">Why</span>{row.why}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="cs-screens" className="case-block" aria-labelledby="screens-title">
              <h2 id="screens-title">Product screens</h2>
              <h3>From writing to revisiting.</h3>
              <ProductGallery />
            </section>

            <section
              id="cs-engineering"
              className="case-block"
              aria-labelledby="engineering-title"
            >
              <h2 id="engineering-title">Engineering</h2>
              <h3>Writing first. Sync second.</h3>
              <p>
                Saving a journal entry should work without a round trip to a
                server. Jouspace writes locally and mirrors entries to Firestore
                in the background for people who opt in. Sync uses timestamps to
                resolve edits and keeps deletion tombstones so entries don’t
                reappear on another device.
              </p>

              <ul className="decision-cards">
                {engineeringDecisions.map((decision) => (
                  <li key={decision.path}>
                    <a
                      href={sourceUrl(decision.path)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="decision-num">({decision.number})</span>
                      <h4>{decision.title}</h4>
                      <p>{decision.description}</p>
                      <span className="decision-source">
                        View {decision.path} ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <section id="cs-pipeline" className="case-block" aria-labelledby="pipeline-title">
              <h2 id="pipeline-title">Stateless AI runtime</h2>
              <h3>Five stages from input validation to SSE token stream.</h3>
              <Architecture />

              <details className="disclosure" style={{ marginTop: "24px" }}>
                <summary>
                  <span className="disclosure-main">
                    <strong>Scope and product boundaries</strong>
                    <span>What runs locally vs. over the network</span>
                  </span>
                  <span className="disclosure-date">Verified</span>
                  <span className="disclosure-icon" aria-hidden="true" />
                </summary>
                <div className="disclosure-body">
                  <p>
                    Local journal storage, recurring themes, optional Firebase
                    sync, and five streamed AI capabilities are available on a
                    shared web and Android codebase.
                  </p>
                  <p>
                    AI and sync require a connection. Entries selected for AI
                    reflection leave the device for processing. Local storage
                    does not use at-rest encryption.
                  </p>
                  <p>
                    <a
                      href={sourceUrl("PROJECT_OVERVIEW.md")}
                      target="_blank"
                      rel="noreferrer"
                      className="decision-source"
                    >
                      Read the documented scope ↗
                    </a>
                  </p>
                </div>
              </details>
            </section>

            <section id="cs-try" className="case-block" aria-labelledby="try-title">
              <h2 id="try-title">Try Jouspace</h2>
              <h3>Explore the live web app or inspect the codebase.</h3>
              <div className="case-actions">
                <a
                  className="btn-editorial btn-editorial--primary"
                  href={flagship.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open web app ↗
                </a>
                <a
                  className="btn-editorial"
                  href={flagship.repository}
                  target="_blank"
                  rel="noreferrer"
                >
                  View source ↗
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>
    </article>
  );
}
