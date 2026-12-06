import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import GridRails from "./GridRails";

const BIO_STATEMENT =
  "NK is an AI Product Engineer based in Greater Delhi. He builds local-first AI software, explains complex technology to 170K+ people on YouTube, and writes about human nature and everyday contradictions.";

const SOFTNESS = 8; // Exact sahor.work softness: 8 characters across the wave front
const HOLD_END = 0.72; // Holds fully lit for the final ~28% of scroll track (hold: 30)

function BioChar({
  char,
  index,
  total,
  progress,
}: {
  char: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * HOLD_END;
  const end = Math.min(HOLD_END, ((index + SOFTNESS) / total) * HOLD_END);
  const color = useTransform(progress, [start, end], ["rgb(199, 199, 199)", "rgb(24, 24, 24)"]);

  return <motion.span style={{ color }}>{char}</motion.span>;
}

export default function BioReveal() {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const chars = Array.from(BIO_STATEMENT);

  return (
    <section className="bio-section" aria-label="Introduction">
      <GridRails tone="light" />
      <div ref={trackRef} className={`bio-track ${prefersReduced ? "bio-track--reduced" : ""}`}>
        <div className="bio-sticky">
          <div className="bio-inner">
            <p className="bio-text" aria-label={BIO_STATEMENT}>
              {prefersReduced
                ? BIO_STATEMENT
                : chars.map((ch, idx) => (
                    <BioChar
                      key={idx}
                      char={ch}
                      index={idx}
                      total={chars.length}
                      progress={scrollYProgress}
                    />
                  ))}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
