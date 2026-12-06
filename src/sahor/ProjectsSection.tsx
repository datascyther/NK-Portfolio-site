import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
} from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import { workItems, type WorkCategory, type WorkItem } from "./portfolioData";

type FilterValue = "All" | WorkCategory;
type ViewMode = "Grid" | "List";

const FILTERS: FilterValue[] = ["All", "Product", "Videos", "Writing"];

function FilterTab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`filter-tab ${active ? "filter-tab--active" : ""}`}
      aria-pressed={active}
      onClick={onClick}
    >
      <span className="choice-paren" aria-hidden="true">(</span>
      {label}
      <span className="choice-paren" aria-hidden="true">)</span>
    </button>
  );
}

function WorkCard({
  item,
  slotIndex,
  prefersReduced,
}: {
  item: WorkItem;
  slotIndex: number;
  prefersReduced: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isLeft = slotIndex % 2 === 0;
  const alignClass = isLeft ? "work-scroll-row--left" : "work-scroll-row--right";
  const cursorType = item.category === "Videos" ? "watch" : "read";

  // Staggered media takes a different path on each side of the grid.
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const cardY = useTransform(
    scrollYProgress,
    [0, 0.42, 1],
    isLeft ? [52, 0, -44] : [76, 0, -62]
  );
  const cardOpacity = useTransform(scrollYProgress, [0, 0.28], [0.45, 1]);

  // Subtle pointer-reactive inner image pan (±7px)
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const sPanX = useSpring(panX, { stiffness: 320, damping: 32 });
  const sPanY = useSpring(panY, { stiffness: 320, damping: 32 });
  const [hovered, setHovered] = useState(false);

  const onMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2 || 1);
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2 || 1);
    panX.set(-nx * 6.5);
    panY.set(-ny * 6.5);
  };

  const onLeave = () => {
    setHovered(false);
    panX.set(0);
    panY.set(0);
  };

  return (
    <div ref={cardRef} className={`work-scroll-row ${alignClass}`}>
      <motion.article
        className={`work-card work-card--${item.aspect}`}
        style={prefersReduced ? undefined : { y: cardY, opacity: cardOpacity }}
      >
        <a
          href={item.href}
          className="work-card-link"
          data-cursor={cursorType}
          target={item.external ? "_blank" : undefined}
          rel={item.external ? "noreferrer" : undefined}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <div className={`work-card-media work-card-media--${item.aspect}`}>
            {item.image ? (
              <motion.img
                src={item.image}
                srcSet={item.imageSrcSet}
                sizes={item.imageSrcSet && (item.aspect === "portrait-4-5"
                  ? "(max-width: 368px) calc(100vw - 32px), 336px"
                  : "(max-width: 572px) calc(100vw - 32px), 540px")}
                className={item.imageTone === "monochrome" ? "work-image--monochrome" : undefined}
                alt={item.imageAlt ?? item.title}
                loading="lazy"
                decoding="async"
                style={
                  prefersReduced
                    ? undefined
                    : { x: sPanX, y: sPanY }
                }
                animate={
                  prefersReduced
                    ? undefined
                    : { scale: hovered ? 1.055 : 1.02 }
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            ) : (
              <motion.div
                className="work-card-poster"
                animate={prefersReduced ? undefined : { scale: hovered ? 1.02 : 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="work-card-poster-index">({item.index})</span>
                <span className="work-card-poster-title">{item.title}</span>
                <div className="work-card-poster-meta">
                  {item.posterTags?.map((tag) => (
                    <span key={tag} className="work-card-poster-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div className="work-card-details">
            <div className="work-card-top">
              <motion.h3
                className="work-card-title"
                animate={prefersReduced ? undefined : { x: hovered ? 3 : 0 }}
                transition={{ type: "spring", stiffness: 460, damping: 32 }}
              >
                {item.title}
              </motion.h3>
              <span className="work-card-cat">({item.categoryLabel})</span>
            </div>
            <p className="work-card-desc">{item.description}</p>
          </div>
        </a>
      </motion.article>
    </div>
  );
}

function WorkListRow({
  item,
  prefersReduced,
}: {
  item: WorkItem;
  prefersReduced: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const rowRef = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ["start end", "start 0.76"],
  });
  const rowY = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const rowOpacity = useTransform(scrollYProgress, [0, 1], [0.52, 1]);
  const cursorType = item.category === "Videos" ? "watch" : "read";

  // Floating preview tracks pointer Y inside the row via spring
  const previewY = useMotionValue(0);
  const sPreviewY = useSpring(previewY, { stiffness: 380, damping: 30 });

  const onMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2 || 1);
    previewY.set(ny * 18);
  };

  return (
    <motion.li ref={rowRef} style={prefersReduced ? undefined : { y: rowY, opacity: rowOpacity }}>
      <a
        href={item.href}
        className={`work-list-row ${hovered ? "work-list-row--hovered" : ""}`}
        data-cursor={cursorType}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noreferrer" : undefined}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setHovered(false);
          previewY.set(0);
        }}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <div className="work-list-text">
          <motion.span
            className="work-list-marker"
            aria-hidden="true"
            animate={{
              scale: hovered ? 1 : 0,
              opacity: hovered ? 1 : 0,
            }}
            transition={{ type: "spring", stiffness: 520, damping: 28 }}
          />
          <motion.div
            className="work-list-headline"
            animate={prefersReduced ? undefined : { x: hovered ? 6 : 0 }}
            transition={{ type: "spring", stiffness: 460, damping: 32 }}
          >
            <span className="work-list-title">{item.title}</span>
            <span className="work-list-cat">({item.categoryLabel})</span>
          </motion.div>
          <p className="work-list-desc">{item.description}</p>
        </div>

        <motion.div
          className="work-list-preview"
          aria-hidden="true"
          style={prefersReduced ? undefined : { y: sPreviewY }}
          animate={{
            opacity: hovered ? 1 : 0,
            scale: hovered ? 1 : 0.92,
          }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="work-list-preview-frame">
            {item.image ? (
              <img
                src={item.image}
                srcSet={item.imageSrcSet}
                sizes={item.imageSrcSet ? "360px" : undefined}
                className={item.imageTone === "monochrome" ? "work-image--monochrome" : undefined}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="work-card-poster work-card-poster--compact">
                <span className="work-card-poster-index">({item.index})</span>
                <span className="work-card-poster-title">{item.title}</span>
              </div>
            )}
          </div>
        </motion.div>
      </a>
    </motion.li>
  );
}

export default function ProjectsSection({
  standalone = false,
  onDarkZoneChange,
}: {
  standalone?: boolean;
  onDarkZoneChange?: (isDark: boolean) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { reducedMotion: prefersReduced, mobileLayout } = useSiteMotion();
  const [filter, setFilter] = useState<FilterValue>("All");
  const [view, setView] = useState<ViewMode>("Grid");

  const { scrollYProgress: enter } = useScroll({
    target: sectionRef,
    offset: ["start 0.58", "start 0.02"],
  });
  const { scrollYProgress: leave } = useScroll({
    target: sectionRef,
    offset: ["end 0.94", "end 0.05"],
    trackContentSize: true,
  });

  const expansion = useTransform(enter, [0, 0.46, 0.76, 1], [0, 1.3, 4.3, 7]);
  const contraction = useTransform(leave, [0, 0.16, 0.54, 1], [7, 5, 1, 0]);
  const circleScale = useTransform(() => Math.min(standalone ? 7 : expansion.get(), contraction.get()));
  const selectedY = useTransform(enter, [0, 1], [18, 0]);
  const headingY = useTransform(leave, [0, 1], ["0svh", "-28svh"]);
  const headingOpacity = useTransform(enter, [0.12, 0.38], [0, 1]);
  const darkZone = useTransform(() => circleScale.get() > 4.3);
  const controlInk = useTransform(expansion, [0, 4.0, 4.4, 7], ["#232323", "#232323", "#ffffff", "#ffffff"]);
  const controlMuted = useTransform(expansion, [0, 4.0, 4.4, 7], ["#565656", "#565656", "#a3a3a3", "#a3a3a3"]);

  useMotionValueEvent(darkZone, "change", (isDark) => onDarkZoneChange?.(isDark));

  const visibleItems =
    filter === "All"
      ? workItems
      : workItems.filter((item) => item.category === filter);

  const useDynamicCircle = !prefersReduced;

  return (
    <section
      ref={sectionRef}
      id="work"
      className={`work-band surface-dark${standalone ? " work-band--standalone" : ""}${useDynamicCircle ? " work-band--animated" : ""}`}
      data-cursor="dark"
      aria-labelledby="work-heading"
      tabIndex={-1}
    >
      {useDynamicCircle ? (
        <div className="work-circle-sticky" aria-hidden="true">
          <motion.div
            className="work-circle-orb"
            style={{ scale: circleScale }}
          />
        </div>
      ) : (
        <div className="work-solid-backdrop" aria-hidden="true" />
      )}

      <div className="shell work-inner">
        <motion.header className="work-header" style={useDynamicCircle && !mobileLayout ? { y: headingY } : undefined}>
          <div className="work-title-lockup">
            {standalone ? (
              <h1 id="work-heading" className="work-title">
                Work
              </h1>
            ) : (
              <motion.h2
                id="work-heading"
                className="work-title"
                style={useDynamicCircle ? { opacity: headingOpacity } : undefined}
              >
                Work
              </motion.h2>
            )}
            <motion.p
              className="work-selected-outline"
              aria-hidden="true"
              style={useDynamicCircle ? { y: selectedY } : undefined}
            >
              Selected
            </motion.p>
          </div>
        </motion.header>

        <motion.div
          className="work-controls"
          style={useDynamicCircle && !standalone ? {
            "--work-control-ink": controlInk,
            "--work-control-muted": controlMuted,
          } as MotionStyle : undefined}
        >
          <div className="work-control-group" role="group" aria-label="Filter work by category">
            <span className="work-control-label">Filter:</span>
            {FILTERS.map((cat) => (
              <FilterTab
                key={cat}
                label={cat}
                active={filter === cat}
                onClick={() => setFilter(cat)}
              />
            ))}
          </div>

          <div className="work-control-group" role="group" aria-label="Switch work layout">
            <span className="work-control-label">View:</span>
            {(["Grid", "List"] as const).map((mode) => (
              <FilterTab
                key={mode}
                label={mode}
                active={view === mode}
                onClick={() => setView(mode)}
              />
            ))}
          </div>
        </motion.div>

        <span className="visually-hidden" role="status">{visibleItems.length} projects</span>
        {visibleItems.length === 0 ? (
          <motion.p
            key="empty"
            className="work-empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            No items match this filter yet.
          </motion.p>
        ) : view === "Grid" ? (
          <motion.div
            key={`grid-${filter}`}
            className="work-cards-stream"
            initial={prefersReduced ? false : { opacity: 0.72, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {visibleItems.map((item, idx) => (
              <WorkCard
                key={item.id}
                item={item}
                slotIndex={idx}
                prefersReduced={prefersReduced}
              />
            ))}
          </motion.div>
        ) : (
          <motion.ul
            key={`list-${filter}`}
            className="work-list"
            role="list"
            initial={prefersReduced ? false : { opacity: 0.72, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {visibleItems.map((item) => (
              <WorkListRow
                key={item.id}
                item={item}
                prefersReduced={prefersReduced}
              />
            ))}
          </motion.ul>
        )}
      </div>

      {useDynamicCircle && <div className="work-circle-out" aria-hidden="true" />}
    </section>
  );
}
