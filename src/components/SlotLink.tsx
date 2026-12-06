import { useEffect, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react";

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
  const [clicked, setClicked] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const displayText = parenthesize ? `(${label})` : label;
  const clickedText = parenthesize ? `(${clickedLabel})` : clickedLabel;

  const triggerClickFlash = () => {
    window.clearTimeout(timerRef.current);
    setClicked(true);
    timerRef.current = window.setTimeout(() => setClicked(false), 480);
  };

  const inner = (
    <span className="slot-link-window">
      <span className={`slot-link-track ${clicked ? "slot-link-track--clicked" : ""}`}>
        <span className="slot-link-copy">{displayText}</span>
        <span className="slot-link-copy" aria-hidden="true">
          {displayText}
        </span>
        <span className="slot-link-copy" aria-hidden="true">
          {clickedText}
        </span>
      </span>
    </span>
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, onClick, ...anchorProps } = rest;
    return (
      <a
        href={href}
        className={`slot-link ${className}`.trim()}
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

  const { onClick, type, ...buttonProps } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={type ?? "button"}
      className={`slot-link ${className}`.trim()}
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
