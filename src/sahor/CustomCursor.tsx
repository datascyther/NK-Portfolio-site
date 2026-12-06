import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useSiteMotion } from "./SiteMotion";

export type CursorVariant = "light" | "dark" | "read" | "watch" | "link" | "copy" | "copied" | "wip";

export default function CustomCursor({ darkZone = false }: { darkZone?: boolean }) {
  const { reducedMotion, finePointer } = useSiteMotion();
  const enabled = !reducedMotion && finePointer;
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [hoverVariant, setHoverVariant] = useState<CursorVariant | null>(null);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Exact sahor.work spring responsiveness
  const x = useSpring(mouseX, { stiffness: 560, damping: 40, mass: 0.5 });
  const y = useSpring(mouseY, { stiffness: 560, damping: 40, mass: 0.5 });

  // Subtle organic velocity deformation on rapid pointer sweeps
  const vx = useVelocity(x);
  const vy = useVelocity(y);
  const speed = useTransform([vx, vy], ([lx, ly]: number[]) =>
    Math.min(1, Math.hypot(lx, ly) / 2400)
  );
  const scaleX = useTransform(speed, [0, 1], [1, 1.14]);
  const scaleY = useTransform(speed, [0, 1], [1, 0.9]);

  useEffect(() => {
    if (!enabled) return;

    let inside = false;
    let lastTarget: EventTarget | null = null;
    let cursorElement: HTMLElement | null = null;
    let externalLink = false;
    let lastVariant: CursorVariant | null = null;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (event.target !== lastTarget) {
        lastTarget = event.target;
        const element = event.target instanceof Element ? event.target : null;
        cursorElement = element?.closest<HTMLElement>("[data-cursor]") ?? null;
        externalLink = !!element?.closest('a[target="_blank"]');
      }
      const variant = (cursorElement?.dataset.cursor as CursorVariant | undefined)
        ?? (externalLink ? "link" : null);
      if (variant !== lastVariant) {
        lastVariant = variant;
        setHoverVariant(variant);
      }
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      if (!inside) {
        inside = true;
        x.jump(event.clientX);
        y.jump(event.clientY);
        setVisible(true);
      }
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setPressed(true);
      else hide();
    };
    const onUp = () => setPressed(false);
    function hide() {
      inside = false;
      setVisible(false);
      setPressed(false);
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab" || event.key === "Escape") hide();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", hide, { passive: true });
    window.addEventListener("blur", hide);
    window.addEventListener("keydown", onKey);
    document.documentElement.addEventListener("pointerleave", hide);

    return () => {
      hide();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("keydown", onKey);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, [enabled, mouseX, mouseY, x, y]);

  if (!enabled) return null;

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
      layout
      className={`custom-cursor custom-cursor--${activeVariant} ${isPill ? "custom-cursor--pill" : ""}`}
      aria-hidden="true"
      style={{
        x,
        y,
        scaleX: isPill ? 1 : scaleX,
        scaleY: isPill ? 1 : scaleY,
      }}
      animate={{
        opacity: visible ? 1 : 0,
        scale: !visible ? 0.5 : pressed ? 0.86 : 1,
      }}
      transition={{
        layout: { type: "spring", stiffness: 520, damping: 36, mass: 0.6 },
        opacity: { duration: 0.15 },
        scale: { type: "spring", stiffness: 600, damping: 32 },
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isPill && (
          <motion.span
            key={activeVariant}
            className="custom-cursor-label"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {labelMap[activeVariant]}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
