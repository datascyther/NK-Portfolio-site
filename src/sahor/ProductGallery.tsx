import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { flagship } from "./portfolioData";
import { useSiteMotion } from "./SiteMotion";
import SlotLink from "./SlotLink";

const screens = ["Journal", "Memory", "AI", "Home"] as const;
type ScreenName = (typeof screens)[number];
const inlineSizes = "(max-width: 760px) calc(100vw - 60px), (max-width: 960px) 52vw, 480px";
const dialogSizes = "(max-height: 500px) and (orientation: landscape) 55vh, (max-width: 700px) calc(100vw - 48px), 62vh";

function ScreenPicker({ selected, choose }: { selected: ScreenName; choose: (screen: ScreenName) => void }) {
  return (
    <div className="choice-group" role="group" aria-label="Choose a Jouspace screen">
      {screens.map((screen) => (
        <button
          key={screen}
          type="button"
          aria-pressed={screen === selected}
          onClick={() => choose(screen)}
        >
          <span className="choice-paren" aria-hidden="true">(</span>
          {screen === "AI" ? "AI reflection" : screen}
          <span className="choice-paren" aria-hidden="true">)</span>
        </button>
      ))}
    </div>
  );
}

export default function ProductGallery() {
  const [selected, setSelected] = useState<ScreenName>("Journal");
  const [displayed, setDisplayed] = useState<ScreenName>("Journal");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const request = useRef(0);
  const { reducedMotion } = useSiteMotion();
  const shot = flagship.screenshots[displayed];

  useEffect(() => () => { request.current++; }, []);

  async function choose(screen: ScreenName) {
    if (screen === selected) return;
    const revision = ++request.current;
    setSelected(screen);
    setLoadError(false);
    if (screen === displayed) return;

    const next = flagship.screenshots[screen];
    const candidate = new Image();
    candidate.sizes = dialogOpen ? dialogSizes : inlineSizes;
    candidate.srcset = next.srcSet;
    candidate.src = next.image;
    try {
      await candidate.decode();
      if (request.current === revision) setDisplayed(screen);
    } catch {
      if (request.current !== revision) return;
      setSelected(displayed);
      setLoadError(true);
    }
  }

  function openDialog(event: MouseEvent<HTMLButtonElement>) {
    if (!dialog.current || dialog.current.open) return;
    opener.current = event.currentTarget;
    setDialogOpen(true);
    dialog.current.showModal();
  }

  function closeDialog() {
    dialog.current?.close();
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }

  return (
    <div className="product-gallery">
      <div className="gallery-toolbar">
        <ScreenPicker selected={selected} choose={choose} />
        <SlotLink label="Enlarge" aria-haspopup="dialog" onClick={openDialog} />
      </div>
      <figure className="gallery-figure" aria-busy={selected !== displayed}>
        <motion.img
          key={displayed}
          src={shot.image}
          srcSet={shot.srcSet}
          sizes={inlineSizes}
          alt={shot.alt}
          width="640"
          height="640"
          decoding="async"
          loading="lazy"
          initial={reducedMotion ? false : { opacity: 0.72 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
        />
        <figcaption aria-live="polite">{shot.caption}</figcaption>
      </figure>
      {loadError && !dialogOpen && <p className="gallery-status" role="status">Couldn’t load that screen. Try again.</p>}

      <dialog
        className="image-dialog"
        data-lenis-prevent
        aria-label="Jouspace screenshots"
        ref={dialog}
        onClose={() => { if (!dialog.current?.open) setDialogOpen(false); }}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className="dialog-content">
          <div className="dialog-toolbar">
            <ScreenPicker selected={selected} choose={choose} />
            <SlotLink label="Close" autoFocus onClick={closeDialog} />
          </div>
          {dialogOpen && (
            <figure className="dialog-figure" aria-busy={selected !== displayed}>
              <img
                src={shot.image}
                srcSet={shot.srcSet}
                sizes={dialogSizes}
                alt={shot.alt}
                width="640"
                height="640"
                decoding="async"
              />
              <figcaption aria-live="polite">{shot.caption}</figcaption>
            </figure>
          )}
          {loadError && dialogOpen && <p className="gallery-status" role="status">Couldn’t load that screen. Try again.</p>}
        </div>
      </dialog>
    </div>
  );
}
