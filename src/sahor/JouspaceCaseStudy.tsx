import { useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import {
  engineeringDecisions,
  flagship,
  jouspaceComparison,
  jouspaceTldr,
  pipeline,
  projects,
} from "./portfolioData";
import ProductGallery from "./ProductGallery";
import SlotLink from "./SlotLink";

const sourceUrl = (path: string) => `${flagship.repository}/blob/main/${path}`;

function Architecture() {
  const [stage, setStage] = useState(0);
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const current = pipeline[stage];

  return (
    <div className="architecture-panel">
      <h4>How an AI reflection reaches the screen</h4>
      <div className="choice-group" role="group" aria-label="Stages of an AI reflection request">
        {pipeline.map((item, index) => (
          <button
            type="button"
            key={item.name}
            aria-pressed={stage === index}
            onClick={() => setStage(index)}
          >
            <span className="choice-paren" aria-hidden="true">(</span>
            {item.name}
            <span className="choice-paren" aria-hidden="true">)</span>
          </button>
        ))}
      </div>
      <div className="architecture-stage" aria-live="polite">
        <motion.div
          key={current.name}
          initial={prefersReduced ? false : { opacity: 0.72, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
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
        </motion.div>
      </div>
    </div>
  );
}

function CaseSection({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.66"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [38, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.64, 1]);

  return (
    <section ref={ref} id={id} className={className} aria-labelledby={label}>
      <motion.div style={prefersReduced ? undefined : { y, opacity }}>
        {children}
      </motion.div>
    </section>
  );
}

export default function JouspaceCaseStudy() {
  const project = projects[0];
  const coverRef = useRef<HTMLDivElement>(null);
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const { scrollYProgress } = useScroll({
    target: coverRef,
    offset: ["start end", "end start"],
  });
  const primaryCoverY = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
  const secondaryCoverY = useTransform(scrollYProgress, [0, 1], ["3.5%", "-3.5%"]);

  return (
    <article className="case-page" aria-labelledby="jouspace-title">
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

          <div ref={coverRef} className="case-cover-grid">
            {(["Home", "Journal"] as const).map((name, index) => (
              <div key={name} className="case-cover-frame">
                <motion.img
                  src={flagship.screenshots[name].image}
                  srcSet={flagship.screenshots[name].srcSet}
                  sizes="(max-width: 760px) 48vw, (max-width: 1300px) 47vw, 614px"
                  width="640"
                  height="640"
                  alt={flagship.screenshots[name].alt}
                  decoding="async"
                  style={prefersReduced ? undefined : {
                    scale: 1.14,
                    y: index === 0 ? primaryCoverY : secondaryCoverY,
                  }}
                />
              </div>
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
            <CaseSection id="cs-tldr" className="case-tldr" label="tldr-label">
              <p id="tldr-label" className="case-tldr-label">
                TL;DR
              </p>
              <p>{jouspaceTldr}</p>
            </CaseSection>

            <CaseSection id="cs-idea" className="case-block" label="idea-title">
              <h2 id="idea-title">The idea</h2>
              <h3>AI useful with your data, not extractive of it.</h3>
              <p>
                Journals make it easy to capture a moment, yet most AI apps
                demand full cloud custody of your private thoughts before
                offering help. I built Jouspace as an open-source (MIT) journal
                that surfaces recurring themes locally and lets you choose
                which entries enter a reflection.
              </p>
              <p>
                Shipped across Web (PWA) and signed Android (APK) from a single
                TypeScript &amp; React 19 codebase, every build is gated by CI/CD
                and a 156-test automated suite.
              </p>

              <ul className="skill-tags" style={{ marginTop: "20px" }} aria-label="Technology stack">
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </CaseSection>

            <CaseSection
              id="cs-decisions"
              className="case-block"
              label="decisions-title"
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
            </CaseSection>

            <CaseSection id="cs-screens" className="case-block" label="screens-title">
              <h2 id="screens-title">Product screens</h2>
              <h3>From writing to revisiting.</h3>
              <ProductGallery />
            </CaseSection>

            <CaseSection
              id="cs-engineering"
              className="case-block"
              label="engineering-title"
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
            </CaseSection>

            <CaseSection id="cs-pipeline" className="case-block" label="pipeline-title">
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
                    sync, 5 streamed AI modes (chat, reflect, insight, summarize,
                    memory), and a 156-test suite run across one shared Web
                    (PWA) and Android (APK) codebase.
                  </p>
                  <p>
                    The Cloudflare Workers edge runtime has no database and zero
                    server-side retention of entries. Only user-selected entries
                    traverse the stateless gateway during a reflection. Local
                    storage does not use at-rest encryption.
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
            </CaseSection>

            <CaseSection id="cs-try" className="case-block" label="try-title">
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
            </CaseSection>
          </div>
        </div>
      </div>
    </article>
  );
}
