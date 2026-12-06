import { experiences } from "../data/portfolio";

export default function ExperienceSection() {
  return (
    <div className="experience-block" id="experience">
      <div className="experience-header">
        <h3>Experience</h3>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-subtle-light)" }}>
          ({experiences.length} roles)
        </span>
      </div>
      <div>
        {experiences.map(({ role, company, period, location, mode, description }) => (
          <details key={`${company}-${role}`} className="disclosure">
            <summary>
              <span className="disclosure-main">
                <strong>{role}</strong>
                <span>{company}</span>
              </span>
              <span className="disclosure-date">{period}</span>
              <span className="disclosure-icon" aria-hidden="true" />
            </summary>
            <div className="disclosure-body">
              <p>{description}</p>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--color-text-subtle-light)" }}>
                {location}
                {mode ? ` · ${mode}` : ""}
              </p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
