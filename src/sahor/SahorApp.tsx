import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Lenis from "lenis";
import About from "./About";
import BioReveal from "./BioReveal";
import Contact from "./Contact";
import CustomCursor from "./CustomCursor";
import Hero from "./Hero";
import GridRails from "./GridRails";
import JouspaceCaseStudy from "./JouspaceCaseStudy";
import Loader from "./Loader";
import Nav, { type PageKind } from "./Nav";
import ProjectsSection from "./ProjectsSection";
import { soundEngine } from "./soundEngine";
import { mobileLayoutQuery, SiteMotion } from "./SiteMotion";

function resolvePage(pathname: string): PageKind {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (clean === "/work/jouspace") return "jouspace";
  if (clean === "/work") return "work";
  if (clean === "/about") return "about";
  return "home";
}

const pageDetails: Record<PageKind, { title: string; description: string }> = {
  home: {
    title: "Nishant K. (Nishant Kumar) | AI Creator & Product Builder",
    description:
      "Nishant K. (Nishant Kumar), also known as madewithnk, is an AI creator and product builder behind Jouspace.",
  },
  about: {
    title: "About Nishant K. (Nishant Kumar) | madewithnk",
    description: "Meet Nishant K. (Nishant Kumar), an AI creator and product builder known as madewithnk.",
  },
  work: {
    title: "Work by Nishant K. | madewithnk",
    description:
      "Selected AI products (Jouspace), YouTube essays (171K+ subscribers), and writing on Substack by NK.",
  },
  jouspace: {
    title: "Jouspace Case Study | Nishant K. (madewithnk)",
    description:
      "Explore how Nishant K. built Jouspace, an open-source AI journal for reflection on the web and Android.",
  },
};

type ScrollDestination = {
  hash?: string;
  top?: number;
  smooth?: boolean;
  focus?: boolean;
};

const routes = new Set(["/", "/work", "/work/jouspace", "/about", "/story"]);

function scrollToDestination(
  { hash, top, smooth, focus }: ScrollDestination,
  scroller: Lenis | null,
) {
  const id = hash === "#about" ? "about-me" : hash?.slice(1);
  const target = id ? document.getElementById(id) : null;

  if (focus) {
    const focused = target ?? document.getElementById("main");
    if (focused && !focused.hasAttribute("tabindex")) focused.tabIndex = -1;
    focused?.focus({ preventScroll: true });
  }
  if (scroller && smooth && (target || top !== undefined)) {
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const scrollMargin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) || 0 : 0;
    const position = target
      ? target.getBoundingClientRect().top + window.scrollY - scrollPadding - scrollMargin
      : top ?? 0;
    scroller.resize();
    scroller.scrollTo(position, {
      duration: 0.72,
      easing: (progress) => 1 - (1 - progress) ** 4,
    });
    return;
  }

  const behavior = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "smooth"
    : "instant";
  scroller?.stop();
  if (target) target.scrollIntoView({ behavior, block: "start" });
  else if (top !== undefined) window.scrollTo({ top, behavior });
  scroller?.resize();
  scroller?.start();
}

export default function SahorApp() {
  return <SiteMotion><Portfolio /></SiteMotion>;
}

function Portfolio() {
  const [page, setPage] = useState<PageKind>(() => resolvePage(window.location.pathname));
  const [showIntro] = useState(() => window.location.pathname === "/" && !window.location.hash);
  const [darkZone, setDarkZone] = useState(() => resolvePage(window.location.pathname) === "work");
  const pendingScroll = useRef<ScrollDestination | null>(null);
  const scroller = useRef<Lenis | null>(null);

  useLayoutEffect(() => {
    if (!pendingScroll.current) return;
    scrollToDestination(pendingScroll.current, scroller.current);
    pendingScroll.current = null;
  }, [page]);

  useEffect(() => {
    const { title, description } = pageDetails[page];
    document.title = title;
    const canonicalPaths: Record<PageKind, string> = { home: "/", about: "/about", work: "/work", jouspace: "/work/jouspace" };
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://madewithnk.web.app${canonicalPaths[page]}`);
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
  }, [page]);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wheelPointer = window.matchMedia("(any-pointer: fine)");
    const compactLayout = window.matchMedia(mobileLayoutQuery);
    function updateScroller() {
      scroller.current?.destroy();
      scroller.current = motionPreference.matches || compactLayout.matches || !wheelPointer.matches ? null : new Lenis({
        autoRaf: true,
        lerp: 0.16,
        syncTouch: false,
        allowNestedScroll: true,
        virtualScroll: ({ deltaX, deltaY, event }) =>
          event.type !== "wheel" || Math.abs(deltaY) >= Math.abs(deltaX),
      });
    }
    updateScroller();
    motionPreference.addEventListener("change", updateScroller);
    wheelPointer.addEventListener("change", updateScroller);
    compactLayout.addEventListener("change", updateScroller);

    const navigation = window.history;
    const previousRestoration = navigation.scrollRestoration;
    navigation.scrollRestoration = "manual";

    const positions = new Map<string, number>();
    let entry: string = navigation.state?.portfolioEntry ?? crypto.randomUUID();
    let activePage = resolvePage(window.location.pathname);
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const initialUrl = path === "/story"
      ? "/#about-me"
      : window.location.href;

    navigation.replaceState({ ...navigation.state, portfolioEntry: entry }, "", initialUrl);
    if (window.location.hash) {
      scrollToDestination({ hash: window.location.hash }, scroller.current);
    }

    let transition: ViewTransition | undefined;
    let revision = 0;
    function navigate(nextPage: PageKind, destination: ScrollDestination, animate = false) {
      const nextRevision = ++revision;
      transition?.skipTransition();
      transition = undefined;

      if (nextPage === activePage) {
        scrollToDestination(destination, scroller.current);
        return;
      }

      function commit() {
        if (nextRevision !== revision) return;
        activePage = nextPage;
        pendingScroll.current = destination;
        setDarkZone(nextPage === "work");
        setPage(nextPage);
      }

      if (animate && !motionPreference.matches && !compactLayout.matches && document.startViewTransition) {
        transition = document.startViewTransition(() => flushSync(commit));
      } else {
        commit();
      }
    }

    function onPopState(event: PopStateEvent) {
      positions.set(entry, window.scrollY);
      entry = event.state?.portfolioEntry ?? crypto.randomUUID();
      const previousTop = positions.get(entry);
      const nextPage = resolvePage(window.location.pathname);

      navigate(nextPage, previousTop === undefined
        ? { hash: window.location.hash, top: 0 }
        : { top: previousTop });
    }
    window.addEventListener("popstate", onPopState);

    function handleLinkClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const url = new URL(anchor.href);
      const pathname = url.pathname.replace(/\/+$/, "") || "/";
      if (url.origin !== window.location.origin || (!href.startsWith("#") && !routes.has(pathname))) return;

      if (pathname === "/story") {
        url.pathname = "/";
        url.hash = "#about-me";
      }
      const nextPage = resolvePage(url.pathname);

      event.preventDefault();
      positions.set(entry, window.scrollY);
      if (url.href !== window.location.href) {
        entry = crypto.randomUUID();
        navigation.pushState({ portfolioEntry: entry }, "", url);
      }
      navigate(nextPage, {
        hash: url.hash,
        top: 0,
        smooth: nextPage === activePage && Boolean(url.hash) && url.hash !== "#main",
        focus: nextPage !== activePage || event.detail === 0,
      }, true);
    }

    // Delegated tactile UI micro-ticks across interactive controls when Sound is enabled
    let lastHoveredEl: Element | null = null;
    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const interactive = (event.target as Element | null)?.closest(
        "a, button, summary"
      );
      if (interactive && interactive !== lastHoveredEl) {
        lastHoveredEl = interactive;
        soundEngine.playHoverTick();
      } else if (!interactive) {
        lastHoveredEl = null;
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const interactive = (event.target as Element | null)?.closest(
        "a, button, summary"
      );
      if (interactive && !interactive.classList.contains("sound-toggle")) {
        soundEngine.playClick(true);
      }
    };

    document.addEventListener("click", handleLinkClick);
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", handleLinkClick);
      document.removeEventListener("pointerover", handlePointerOver);
      document.removeEventListener("pointerdown", handlePointerDown);
      revision++;
      transition?.skipTransition();
      motionPreference.removeEventListener("change", updateScroller);
      wheelPointer.removeEventListener("change", updateScroller);
      compactLayout.removeEventListener("change", updateScroller);
      scroller.current?.destroy();
      scroller.current = null;
      navigation.scrollRestoration = previousRestoration;
    };
  }, []);

  return (
    <div id="top" className={`site site--${page}`}>
      <GridRails />
      {showIntro && <Loader />}
      <CustomCursor darkZone={darkZone} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav page={page} darkZone={darkZone} />
      <main id="main" tabIndex={-1}>
        {page === "jouspace" ? (
          <JouspaceCaseStudy />
        ) : page === "work" ? (
          <ProjectsSection standalone onDarkZoneChange={setDarkZone} />
        ) : page === "about" ? (
          <About standalone />
        ) : (
          <>
            <Hero intro={showIntro} />
            <BioReveal />
            <ProjectsSection onDarkZoneChange={setDarkZone} />
            <About />
          </>
        )}
      </main>
      <Contact />
    </div>
  );
}
