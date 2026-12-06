import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";

interface BaseProps {
  label: string;
  clickedLabel?: string;
  parenthesize?: boolean;
  className?: string;
}

type AnchorSlotProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
    href: string;
  };

type ButtonSlotProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
    href?: undefined;
  };

export type SlotLinkProps = AnchorSlotProps | ButtonSlotProps;

export default function SlotLink({
  label,
  clickedLabel = "Clicked",
  parenthesize = true,
  className = "",
  ...rest
}: SlotLinkProps) {
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const [clicked, setClicked] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  // Subtle magnetic micro-pull (±3.5px) on pointer hover
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 420, damping: 28, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 420, damping: 28, mass: 0.4 });

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const displayText = parenthesize ? `(${label})` : label;
  const clickedText = parenthesize ? `(${clickedLabel})` : clickedLabel;

  const triggerClickFlash = () => {
    if (prefersReduced) return;
    window.clearTimeout(timerRef.current);
    setClicked(true);
    timerRef.current = window.setTimeout(() => setClicked(false), 480);
  };

  const handleMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2 || 1);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2 || 1);
    mx.set(dx * 3.2);
    my.set(dy * 2.2);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const inner = (
    <motion.span
      className="slot-link-magnetic"
      style={prefersReduced ? undefined : { x: sx, y: sy }}
    >
      <span className="slot-link-window">
        <span className={`slot-link-track ${clicked ? "slot-link-track--clicked" : ""}`}>
          <span className="slot-link-copy">{displayText}</span>
          <span className="slot-link-copy slot-link-copy--hover" aria-hidden="true">
            {displayText}
          </span>
          <span className="slot-link-copy" aria-hidden="true">
            {clickedText}
          </span>
        </span>
      </span>
    </motion.span>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, onClick, onPointerMove, onPointerLeave, ...anchorProps } = rest as AnchorSlotProps;
    return (
      <a
        href={href}
        className={`slot-link ${className}`.trim()}
        onPointerMove={(e) => {
          handleMove(e);
          onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          handleLeave();
          onPointerLeave?.(e);
        }}
        onClick={(e) => {
          triggerClickFlash();
          onClick?.(e);
        }}
        {...anchorProps}
      >
        {inner}
      </a>
    );
  }

  const { onClick, onPointerMove, onPointerLeave, type, ...buttonProps } =
    rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={type ?? "button"}
      className={`slot-link ${className}`.trim()}
      onPointerMove={(e) => {
        handleMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        handleLeave();
        onPointerLeave?.(e);
      }}
      onClick={(e) => {
        triggerClickFlash();
        onClick?.(e);
      }}
      {...buttonProps}
    >
      {inner}
    </button>
  );
}
