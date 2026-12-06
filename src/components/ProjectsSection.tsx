import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { workItems, type WorkCategory, type WorkItem } from "../data/portfolio";
import GridRails from "./GridRails";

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
      <span className="filter-paren" aria-hidden="true">
        {active ? "(" : ""}
      </span>
      <span>{label}</span>
      <span className="filter-paren" aria-hidden="true">
        {active ? ")" : ""}
      </span>
    </button>
  );
}

function WorkCard({ item, slotIndex }: { item: WorkItem; slotIndex: number }) {
  const alignClass = slotIndex % 2 === 0 ? "work-scroll-row--left" : "work-scroll-row--right";
  const cursorType = item.category === "Videos" ? "watch" : "read";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`work-scroll-row ${alignClass}`}
    >
      <article className={`work-card work-card--${item.aspect}`}>
        <a
          href={item.href}
          className="work-card-link"
          data-cursor={cursorType}
          target={item.external ? "_blank" : undefined}
          rel={item.external ? "noreferrer" : undefined}
        >
          <div className={`work-card-media work-card-media--${item.aspect}`}>
            {item.image ? (
              <img
                src={item.image}
                alt={item.imageAlt ?? item.title}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="work-card-poster">
                <span className="work-card-poster-index">({item.index})</span>
                <span className="work-card-poster-title">{item.title}</span>
                <div className="work-card-poster-meta">
                  {item.posterTags?.map((tag) => (
                    <span key={tag} className="work-card-poster-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="work-card-details">
            <div className="work-card-top">
              <h3 className="work-card-title">{item.title}</h3>
              <span className="work-card-cat">({item.categoryLabel})</span>
            </div>
            <p className="work-card-desc">{item.description}</p>
          </div>
        </a>
      </article>
    </motion.div>
  );
}

function WorkListRow({ item }: { item: WorkItem }) {
  const [hovered, setHovered] = useState(false);
  const cursorType = item.category === "Videos" ? "watch" : "read";

  return (
    <a
      role="listitem"
      href={item.href}
      className="work-list-row"
      data-cursor={cursorType}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noreferrer" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className="work-list-text">
        <span
          className={`work-list-marker ${hovered ? "work-list-marker--active" : ""}`}
          aria-hidden="true"
        />
        <div className="work-list-headline">
          <span className="work-list-title">{item.title}</span>
          <span className="work-list-cat">({item.categoryLabel})</span>
        </div>
        <p className="work-list-desc">{item.description}</p>
      </div>

      <div
        className={`work-list-preview ${hovered ? "work-list-preview--visible" : ""}`}
        aria-hidden="true"
      >
        <div className="work-list-preview-frame">
          {item.image ? (
            <img src={item.image} alt="" loading="lazy" decoding="async" />
          ) : (
            <div className="work-card-poster work-card-poster--compact">
              <span className="work-card-poster-index">({item.index})</span>
              <span className="work-card-poster-title">{item.title}</span>
            </div>
          )}
        </div>
      </div>
    </a>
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
  const prefersReduced = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterValue>("All");
  const [view, setView] = useState<ViewMode>("Grid");

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Exact sahor.work Circle scroll scale: 0 -> 8 -> 8 -> 0 with dedicated Circle In / Circle Out runways
  const rawCircleScale = useTransform(
    scrollYProgress,
    [0.01, 0.13, 0.85, 0.97],
    [0, 8, 8, 0]
  );
  const circleScale = useSpring(rawCircleScale, {
    stiffness: 420,
    damping: 52,
    mass: 0.9,
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (standalone) return;
    onDarkZoneChange?.(v > 0.1 && v < 0.88);
  });

  const visibleItems =
    filter === "All"
      ? workItems
      : workItems.filter((item) => item.category === filter);

  const useDynamicCircle = !standalone && !prefersReduced;

  return (
    <section
      ref={sectionRef}
      id="work"
      className={`work-band surface-dark ${standalone ? "work-band--standalone" : ""}`}
      data-cursor="dark"
      aria-labelledby="work-heading"
      tabIndex={-1}
    >
      {/* Scroll-driven 434px Expanding Black Circle (exact sahor.work Circle / Circle Out) */}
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

      <GridRails tone="dark" />

      <motion.div className="shell work-inner">
        <header className="work-header">
          <div className="work-title-lockup">
            {standalone ? (
              <h1 id="work-heading" className="work-title">
                Work
              </h1>
            ) : (
              <h2 id="work-heading" className="work-title">
                Work
              </h2>
            )}
            <p className="work-selected-outline" aria-hidden="true">
              Selected
            </p>
          </div>
        </header>

        <div className="work-controls">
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
        </div>

        <AnimatePresence mode="wait">
          {visibleItems.length === 0 ? (
            <motion.p
              key="empty"
              className="work-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              No items match this filter yet.
            </motion.p>
          ) : view === "Grid" ? (
            <motion.div
              key={`grid-${filter}`}
              className="work-cards-stream"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              {visibleItems.map((item, idx) => (
                <WorkCard key={item.id} item={item} slotIndex={idx} />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`list-${filter}`}
              className="work-list"
              role="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
            >
              {visibleItems.map((item) => (
                <WorkListRow key={item.id} item={item} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {useDynamicCircle && <div className="work-circle-out" aria-hidden="true" />}
    </section>
  );
}
