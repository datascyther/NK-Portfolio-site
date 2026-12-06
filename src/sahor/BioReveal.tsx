import { useRef, type CSSProperties } from "react";
import { motion, useScroll, useTransform, type MotionStyle } from "framer-motion";
import { useSiteMotion } from "./SiteMotion";

const BIO_STATEMENT =
  "Hi, I’m NK. I build things with AI, explain technology without the hype, and write from life. Self-taught engineer shipping end-to-end LLM products like Jouspace, while growing @madewithnk to 171K+ subscribers and 81M+ views by treating every video like a product.";

const chars = Array.from(BIO_STATEMENT);

export default function BioReveal() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { reducedMotion: prefersReduced } = useSiteMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 0.22", "end end"],
  });

  const reveal = useTransform(scrollYProgress, [0, 0.72], [0, chars.length + 7]);

  return (
    <section className="bio-section" aria-label="Introduction">
      <div ref={trackRef} className={`bio-track ${prefersReduced ? "bio-track--reduced" : ""}`}>
        <div className="bio-sticky">
          <div className="bio-inner">
            <p className="bio-text">
              {prefersReduced ? BIO_STATEMENT : (
                <>
                  <span className="visually-hidden">{BIO_STATEMENT}</span>
                  <motion.span aria-hidden="true" style={{ "--bio-progress": reveal } as MotionStyle}>
                    {chars.map((char, index) => (
                      <span
                        key={index}
                        className="bio-char"
                        style={{ "--bio-index": index } as CSSProperties}
                      >
                        {char}
                      </span>
                    ))}
                  </motion.span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
