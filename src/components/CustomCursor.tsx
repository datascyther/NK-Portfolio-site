import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export type CursorVariant = "light" | "dark" | "read" | "watch" | "link" | "copy" | "copied" | "wip";

export default function CustomCursor({ darkZone = false }: { darkZone?: boolean }) {
  const prefersReduced = useReducedMotion() ?? false;
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverVariant, setHoverVariant] = useState<CursorVariant | null>(null);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const x = useSpring(mouseX, { stiffness: 500, damping: 42, mass: 0.6 });
  const y = useSpring(mouseY, { stiffness: 500, damping: 42, mass: 0.6 });

  useEffect(() => {
    if (prefersReduced || typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!finePointer.matches) return;

    setEnabled(true);

    const resolveCursorFromTarget = (target: EventTarget | null): CursorVariant | null => {
      if (!(target instanceof Element)) return null;
      const el = target.closest<HTMLElement>("[data-cursor]");
      if (el?.dataset.cursor) {
        return el.dataset.cursor as CursorVariant;
      }
      const externalLink = target.closest<HTMLAnchorElement>('a[target="_blank"]');
      if (externalLink) return "link";
      return null;
    };

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      setHoverVariant(resolveCursorFromTarget(e.target));
    };

    const onLeave = () => {
      setVisible(false);
    };

    const onEnter = () => {
      setVisible(true);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
    };
  }, [prefersReduced, mouseX, mouseY]);

  if (!enabled || prefersReduced) return null;

  const activeVariant: CursorVariant = hoverVariant ?? (darkZone ? "dark" : "light");
  const isPill =
    activeVariant === "read" ||
    activeVariant === "watch" ||
    activeVariant === "link" ||
    activeVariant === "copy" ||
    activeVariant === "copied" ||
    activeVariant === "wip";

  const labelMap: Partial<Record<CursorVariant, string>> = {
    read: "(Read)",
    watch: "(Watch)",
    link: "↗",
    copy: "(Copy Email)",
    copied: "(Copied)",
    wip: "(WIP)",
  };

  return (
    <motion.div
      className={`custom-cursor custom-cursor--${activeVariant} ${isPill ? "custom-cursor--pill" : ""}`}
      aria-hidden="true"
      style={{ x, y }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.6,
      }}
      transition={{ duration: 0.16, ease: [0.44, 0, 0.56, 1] }}
    >
      {isPill && <span className="custom-cursor-label">{labelMap[activeVariant]}</span>}
    </motion.div>
  );
}
