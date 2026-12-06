import { motion } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import { hasSeenLoader } from "./Loader";
import { profile } from "./portfolioData";
import SlotLink from "./SlotLink";
import SoundToggle from "./SoundToggle";

export type PageKind = "home" | "about" | "work" | "jouspace";

export default function Nav({
  page,
  darkZone = false,
}: {
  page: PageKind;
  darkZone?: boolean;
}) {
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const isDark = darkZone;
  const delay = page !== "home" || window.location.hash || hasSeenLoader() ? 0.04 : 0.2;

  return (
    <motion.header
      className={`site-header ${isDark ? "site-header--dark" : ""}`}
      initial={prefersReduced ? false : { y: -68, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.44, 0, 0.56, 1] }}
    >
      <nav className="shell nav-bar" aria-label="Main navigation">
        <a
          className="nav-brand"
          href="/"
          aria-label={`${profile.name}, home`}
          data-cursor={isDark ? "dark" : "light"}
        >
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
            href="/about"
            aria-current={page === "about" ? "page" : undefined}
          />
          <SlotLink label="Contact" href="#contact" />
        </div>

        <div className="nav-right-cluster">
          <SoundToggle />
          <a
            className="nav-status"
            href="#contact"
            aria-label="Open to think. Jump to contact"
          >
            <svg
              className="status-mark"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.55"
              strokeLinecap="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M8.2 2.1l7.3 19.5M2.2 15.9l19.6-7.4M2.9 7.7l18.4 8.8M7.7 21.2l8.8-18.4" />
            </svg>
            <span className="nav-status-label">Open to think</span>
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
