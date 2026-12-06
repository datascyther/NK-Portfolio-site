import { education, profile } from "../data/portfolio";
import ExperienceSection from "./ExperienceSection";
import GridRails from "./GridRails";
import SlotLink from "./SlotLink";

export default function About() {
  return (
    <section
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
      tabIndex={-1}
    >
      <GridRails tone="light" />
      <div className="shell" id="about-me">
        <header className="about-hero">
          <h2 id="about-heading" className="about-outline-title">About</h2>
        </header>

        <div className="about-grid">
          <div className="about-portrait-col">
            <figure className="about-portrait-frame" style={{ margin: 0 }}>
              <img
                src="/images/about-portrait.png"
                alt={`Portrait of ${profile.fullName}`}
                loading="lazy"
                decoding="async"
              />
              <figcaption className="about-portrait-meta">
                <span>{profile.fullName}</span>
                <span>({profile.pronouns})</span>
              </figcaption>
            </figure>
          </div>

          <div className="about-main-col">
            <h3 className="about-heading">
              From explaining AI to <span className="serif-em">building</span>{" "}
              with it.
            </h3>
            <div className="about-prose">
              <p>
                I’m {profile.fullName}, an AI product engineer based in{" "}
                {profile.location}. I started sharing what I was learning about
                AI and technology on YouTube in 2022, growing{" "}
                <a href={profile.youtube} target="_blank" rel="noreferrer">
                  @madewithnk
                </a>{" "}
                to 170K+ subscribers by treating content like a product—watching
                where people lose interest and refining how ideas land.
              </p>
              <p>
                In 2025, I started building{" "}
                <a href="/work/jouspace">Jouspace</a> because I wanted a way to
                revisit an earlier thought and see how it connected to what I
                was writing now.
              </p>
              <p>
                The projects, videos, and essays all begin the same way: I
                notice something I don’t understand yet and spend time with it
                until it becomes clear.
              </p>
            </div>

            <ExperienceSection />
          </div>

          <aside className="about-side-col" aria-label="Education, skills, and résumé">
            <div className="about-side-block">
              <h3>Education</h3>
              <p>
                <strong>{education.degree}</strong>
              </p>
              <p>{education.field}</p>
              <p>{education.school}</p>
              <p>{education.period}</p>
            </div>

            <div className="about-side-block">
              <h3>Areas of focus</h3>
              <ul className="skill-tags">
                {profile.topSkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="about-side-block">
              <h3>Documents</h3>
              <SlotLink
                label="View Résumé"
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
              />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
