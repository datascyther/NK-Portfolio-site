import { useRef, useState } from "react";
import { flagship } from "../data/portfolio";
import SlotLink from "./SlotLink";

const screens = ["Journal", "Memory", "AI", "Home"] as const;
type ScreenName = (typeof screens)[number];

function ScreenPicker({
  selected,
  choose,
}: {
  selected: ScreenName;
  choose: (screen: ScreenName) => void;
}) {
  return (
    <div className="choice-group" role="group" aria-label="Choose a Jouspace screen">
      {screens.map((screen) => {
        const label = screen === "AI" ? "AI reflection" : screen;
        const active = screen === selected;
        return (
          <button
            key={screen}
            type="button"
            aria-pressed={active}
            onClick={() => choose(screen)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default function ProductGallery() {
  const [selected, choose] = useState<ScreenName>("Journal");
  const dialog = useRef<HTMLDialogElement>(null);
  const shot = flagship.screenshots[selected];

  return (
    <div className="product-gallery">
      <div className="gallery-toolbar">
        <ScreenPicker selected={selected} choose={choose} />
        <SlotLink
          label="Enlarge screenshot"
          parenthesize={false}
          onClick={() => dialog.current?.showModal()}
        />
      </div>
      <figure className="gallery-figure">
        <img
          key={selected}
          src={shot.image}
          alt={shot.alt}
          width="1400"
          height="1400"
          decoding="async"
          loading="lazy"
        />
        <figcaption aria-live="polite">{shot.caption}</figcaption>
      </figure>

      <dialog
        className="image-dialog"
        aria-label="Jouspace screenshots"
        ref={dialog}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="dialog-content">
          <div className="dialog-toolbar">
            <ScreenPicker selected={selected} choose={choose} />
            <SlotLink
              label="Close"
              parenthesize={false}
              autoFocus
              onClick={() => dialog.current?.close()}
            />
          </div>
          <figure className="dialog-figure">
            <img
              src={shot.image}
              alt={shot.alt}
              width="1400"
              height="1400"
              loading="lazy"
            />
            <figcaption aria-live="polite">{shot.caption}</figcaption>
          </figure>
        </div>
      </dialog>
    </div>
  );
}
