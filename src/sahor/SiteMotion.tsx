import { createContext, useContext, useMemo, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useMedia, usePrefersReducedMotion } from "../hooks/useMedia";

export const mobileLayoutQuery = "(max-width: 760px), (orientation: landscape) and (max-height: 500px) and (pointer: coarse)";

const SiteMotionContext = createContext({ reducedMotion: false, finePointer: false, mobileLayout: false });

export function SiteMotion({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const mobileLayout = useMedia(mobileLayoutQuery);
  const hasFinePointer = useMedia("(any-pointer: fine) and (any-hover: hover)");
  const finePointer = hasFinePointer && !mobileLayout;
  const preferences = useMemo(
    () => ({ reducedMotion, finePointer, mobileLayout }),
    [reducedMotion, finePointer, mobileLayout],
  );

  return (
    <SiteMotionContext.Provider value={preferences}>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
        {children}
      </MotionConfig>
    </SiteMotionContext.Provider>
  );
}

export function useSiteMotion() {
  return useContext(SiteMotionContext);
}
