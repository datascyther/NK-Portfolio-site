import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";

export const LOADER_SEEN_KEY = "nk_loader_seen_2026";

export function hasSeenLoader(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return Boolean(sessionStorage.getItem(LOADER_SEEN_KEY));
  } catch {
    return false;
  }
}

export default function Loader() {
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const [visible, setVisible] = useState(() => !hasSeenLoader());

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    if (!visible) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(LOADER_SEEN_KEY, "1");
      } catch {
        // Ignore storage restrictions.
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [prefersReduced, visible]);

  if (prefersReduced) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="page-loader"
          aria-hidden="true"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.36, ease: [0.12, 0.23, 0.5, 1] }}
        >
          <motion.span
            className="page-loader-mark"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            madewithnk
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
