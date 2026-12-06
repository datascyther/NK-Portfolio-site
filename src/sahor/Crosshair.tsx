import { motion } from "framer-motion";

export function Crosshair({ active = false }: { active?: boolean }) {
  return (
    <motion.span
      className="crosshair"
      aria-hidden="true"
      animate={{
        rotate: active ? 90 : 0,
        scale: active ? 1.18 : 1,
      }}
      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
    />
  );
}

export function CrosshairRow({
  position,
  active = false,
}: {
  position: "top" | "mid" | "bottom";
  active?: boolean;
}) {
  return (
    <div className={`crosshair-row crosshair-row--${position}`} aria-hidden="true">
      <Crosshair active={active} />
      <Crosshair active={active} />
    </div>
  );
}
