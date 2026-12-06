import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import ExperienceSection from "./ExperienceSection";
import { certifications, education, profile } from "./portfolioData";
import SlotLink from "./SlotLink";

export default function About({ standalone = false }: { standalone?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const ProfileHeading = standalone ? "h2" : "h3";

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 0.28"],
  });
  const titleScale = useTransform(scrollYProgress, [0, 1], [1.4, 1]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["-22svh", "0svh"]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className={`about-section${standalone ? " about-section--standalone" : ""}`}
      aria-labelledby="about-heading"
      tabIndex={-1}
    >
      <div className="shell" id="about-me">
        <header className="about-hero">
          {standalone ? (
            <h1 id="about-heading" className="about-outline-title">About</h1>
          ) : (
            <motion.h2
              id="about-heading"
              className="about-outline-title"
              style={prefersReduced ? undefined : { scale: titleScale, y: titleY }}
            >
              About
            </motion.h2>
          )}
        </header>

        <div className="about-grid">
          {standalone && (
            <div className="about-portrait-col">
              <img
                className="about-portrait"
                src="/images/nishant-about-360.webp"
                srcSet="/images/nishant-about-360.webp 360w, /images/nishant-about-720.webp 720w"
                sizes="(max-width: 392px) calc(100vw - 32px), (max-width: 960px) 360px, 286px"
                width="360"
                height="451"
                alt={`Portrait of ${profile.fullName}`}
                decoding="async"
                fetchPriority="high"
              />
            </div>
          )}
          <motion.div
            className="about-main-col"
            initial={prefersReduced || standalone ? false : { opacity: 0.7, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProfileHeading className="about-heading">
              Building with AI. Explaining without{" "}
              <span className="serif-em">hype</span>. Writing from life.
            </ProfileHeading>
            <div className="about-prose">
              <p>
                Hi, I’m {profile.fullName} (NK), a self-taught AI product
                engineer based in {profile.location}. Since 2022, I’ve grown{" "}
                <a href={profile.youtube} target="_blank" rel="noreferrer">
                  @madewithnk
                </a>{" "}
                to <strong>171K+ subscribers and 81M+ views</strong> by treating
                content like a product: measuring retention, killing formats
                that didn’t work, and doubling down on clarity over hype.
              </p>
              <p>
                On the engineering side, I build and ship LLM-powered products
                end to end, from architecture and model orchestration to the
                automated tests and evals that keep systems honest. I built{" "}
                <a href="/work/jouspace">Jouspace</a> around one principle:{" "}
                <em>“AI useful with your data, not extractive of it.”</em> It’s an open-source
                (MIT) AI journal across Web (PWA) and Android (APK).
              </p>
              <p>
                Alongside code and videos, I write essays on{" "}
                <a href={profile.substack} target="_blank" rel="noreferrer">
                  Substack
                </a>{" "}
                about life, ideas, and human nature, questioning almost
                everything until it makes sense.
              </p>
            </div>

            <ExperienceSection />
          </motion.div>

          <motion.aside
            className="about-side-col"
            aria-label="Education, skills, certifications, and résumé"
            initial={prefersReduced || standalone ? false : { opacity: 0.7, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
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
              <h3>Core stack &amp; skills</h3>
              <ul className="skill-tags">
                {profile.topSkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>

            <div className="about-side-block">
              <h3>Certifications</h3>
              <ul className="cert-list">
                {certifications.map((cert) => (
                  <li key={`${cert.issuer}-${cert.title}`}>
                    <strong>{cert.title}</strong>
                    <span>
                      {cert.issuer}
                      {cert.date ? ` · ${cert.date}` : ""}
                    </span>
                  </li>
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
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
