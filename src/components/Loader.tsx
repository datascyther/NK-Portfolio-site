import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const STORAGE_KEY = "nk_loader_seen_2026";

export default function Loader() {
  const prefersReduced = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return !sessionStorage.getItem(STORAGE_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    if (!visible) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors in private browsing.
      }
    }, 360);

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
          transition={{ duration: 0.6, ease: [0.12, 0.23, 0.5, 1] }}
        >
          <motion.span
            className="page-loader-mark"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            madewithnk
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
