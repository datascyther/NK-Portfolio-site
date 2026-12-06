import { useEffect, useState } from "react";
import Lenis from "lenis";
import About from "./components/About";
import BioReveal from "./components/BioReveal";
import EmailFooter from "./components/EmailFooter";
import Story from "./components/Story";
import CustomCursor from "./components/CustomCursor";
import Hero from "./components/Hero";
import JouspaceCaseStudy from "./components/JouspaceCaseStudy";
import Loader from "./components/Loader";
import Nav, { type PageKind as NavPage } from "./components/Nav";
import ProjectsSection from "./components/ProjectsSection";

type PageKind = NavPage | "story";

const path = window.location.pathname.replace(/\/+$/, "") || "/";
const legacyStory = path === "/" && ["#about", "#experience"].includes(window.location.hash);
const page: PageKind = path === "/work/jouspace" ? "jouspace"
  : path === "/story" || path === "/about" || legacyStory ? "story"
  : path === "/work" ? "work" : "home";

const pageDetails: Record<PageKind, { title: string; description: string }> = {
  story: { title: "Story · madewithnk", description: "Nishant Kumar’s experience and background." },
  home: {
    title: "madewithnk · NK (Portfolio 2026)",
    description:
      "NK (Nishant Kumar) — AI Product Engineer building local-first AI software, explaining technology to 170K+ on YouTube, and writing about life.",
  },
  work: {
    title: "Work · madewithnk",
    description:
      "Selected AI products, technology videos, creative experiments, and essays by NK.",
  },
  jouspace: {
    title: "Jouspace Case Study · madewithnk",
    description:
      "How NK built Jouspace, a local-first journal for web and Android with optional sync and streamed AI reflections.",
  },
};

export default function App() {
  const [darkZone, setDarkZone] = useState(page === "work");

  useEffect(() => {
    const { title, description } = pageDetails[page];
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);

    if (legacyStory) window.history.replaceState(null, "", `/story${window.location.search}${window.location.hash}`);
    const aliases = new Map([
      ["context", "cs-idea"], ["product-flow", "cs-screens"],
      ["engineering", "cs-engineering"], ["try-jouspace", "cs-try"],
    ]);
    const hash = window.location.hash.slice(1);
    const id = page === "jouspace" ? aliases.get(hash) ?? hash : hash;
    document.getElementById(id)?.scrollIntoView();

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    function followLegacyHash() {
      const { pathname, search, hash } = window.location;
      if (pathname === "/" && ["#about", "#experience"].includes(hash)) {
        window.location.replace(`/story${search}${hash}`);
      }
    }
    window.addEventListener("hashchange", followLegacyHash);
    if (prefersReducedMotion) return () => window.removeEventListener("hashchange", followLegacyHash);

    const lenis = new Lenis({
      duration: 1.08,
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const handleHashClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>(
        'a[href^="#"]'
      );
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const targetEl = document.getElementById(hash.slice(1));
      if (!targetEl) return;
      event.preventDefault();
      lenis.scrollTo(targetEl, { duration: 1.15 });
      window.history.pushState(null, "", hash);
    };

    document.addEventListener("click", handleHashClick);

    return () => {
      document.removeEventListener("click", handleHashClick);
      window.removeEventListener("hashchange", followLegacyHash);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <div id="top" className={`site site--${page}`}>
      <Loader />
      <CustomCursor darkZone={darkZone} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav page={page === "story" ? "jouspace" : page} darkZone={darkZone} />
      <main id="main" tabIndex={-1}>
        {page === "jouspace" ? (
          <JouspaceCaseStudy />
        ) : page === "story" ? (
          <Story />
        ) : page === "work" ? (
          <ProjectsSection standalone />
        ) : (
          <>
            <Hero />
            <BioReveal />
            <ProjectsSection onDarkZoneChange={setDarkZone} />
            <About />
          </>
        )}
      </main>
      <EmailFooter />
    </div>
  );
}
