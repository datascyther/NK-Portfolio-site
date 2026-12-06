import { profile } from "../data/portfolio";
import SlotLink from "./SlotLink";

export type PageKind = "home" | "work" | "jouspace";

export default function Nav({
  page,
  darkZone = false,
}: {
  page: PageKind;
  darkZone?: boolean;
}) {
  const isDark = page === "work" || darkZone;

  return (
    <header className={`site-header ${isDark ? "site-header--dark" : ""}`}>
      <nav className="shell nav-bar" aria-label="Main navigation">
        <a
          className="nav-brand"
          href="/"
          aria-label={`${profile.name}, home`}
          data-cursor={isDark ? "dark" : "light"}
        >
          <svg
            className="nav-logo-mark"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2.5"
              y="2.5"
              width="19"
              height="19"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M7.5 16.5V7.5L13.5 16.5V7.5M16.5 7.5V16.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
          <span>{profile.name}</span>
        </a>

        <div className="nav-links">
          <SlotLink
            label="Work"
            href={page === "home" ? "#work" : "/work"}
            aria-current={page === "work" || page === "jouspace" ? "page" : undefined}
          />
          <SlotLink
            label="About"
            href={page === "home" ? "#about-me" : "/#about-me"}
          />
          <SlotLink label="Contact" href="#contact" />
        </div>

        <span className="nav-status">
          <span className="nav-thinking-mark" aria-hidden="true">✳</span>
          <span className="nav-status-label">Open to think</span>
        </span>
      </nav>
    </header>
  );
}
