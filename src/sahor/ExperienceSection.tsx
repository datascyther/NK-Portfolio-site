import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import { experiences, type Experience } from "./portfolioData";

function ExperienceRow({
  item,
  prefersReduced,
}: {
  item: Experience;
  prefersReduced: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`exp-accordion ${open ? "exp-accordion--open" : ""}`}>
      <button
        type="button"
        className="exp-trigger"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="disclosure-main">
          <strong>{item.role}</strong>
          <span>{item.company}</span>
        </span>
        <span className="disclosure-date">{item.period}</span>
        <motion.span
          className="exp-plus-icon"
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ type: "spring", stiffness: 460, damping: 30 }}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            className="exp-panel"
            initial={prefersReduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="disclosure-body">
              <p>{item.description}</p>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-subtle-light)" }}>
                {item.location}
                {item.mode ? ` · ${item.mode}` : ""}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ExperienceSection() {
  const { reducedMotion: prefersReduced } = useSiteMotion();

  return (
    <div className="experience-block" id="experience">
      <div className="experience-header">
        <h3>Experience</h3>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-subtle-light)" }}>
          ({experiences.length} roles)
        </span>
      </div>
      <div>
        {experiences.map((item) => (
          <ExperienceRow
            key={`${item.company}-${item.role}`}
            item={item}
            prefersReduced={prefersReduced}
          />
        ))}
      </div>
    </div>
  );
}
