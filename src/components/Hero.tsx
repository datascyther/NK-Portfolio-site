import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { profile } from "../data/portfolio";
import GridRails from "./GridRails";
import ScanimationWordmark from "./ScanimationWordmark";

const DISCIPLINES = ["+AI Product Engineering", "+Technology Videos", "+Writing"];

const HELLO_PATH =
  "M 0 74.325 C 18.167 62.158 43.5 45.44 51.5 23.39 C 58.492 4.119 50.501 -5.108 42.5 2.873 C 31 14.344 32.5 56.886 29 84.825 C 30.167 70.194 35.5 46.045 54.5 46.825 C 71.5 47.523 51.613 80.809 65 84.825 C 91.667 92.825 117 45.325 98.5 45.325 C 84.5 45.325 69.5 80.959 98.5 84.825 C 132.25 89.325 157 8.325 139 8.325 C 124 8.325 109 81.325 136.5 83.325 C 173.618 86.025 194.5 11.325 177 9.325 C 159.5 7.325 147 83.5 173.5 83.5 C 194.155 83.5 192 63.386 212.5 48.386 C 204 51.386 184.012 77.95 209.5 85 C 234.425 88.012 239.5 45.325 219.5 46.825 C 207.025 47.761 221 72.825 257 49.325";

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 500,
    damping: 60,
    mass: 1,
  });

  const subOpacity = useTransform(smoothProgress, [0, 0.45], [1, 0]);
  const subY = useTransform(smoothProgress, [0, 0.45], [0, -24]);
  const stageY = useTransform(smoothProgress, [0, 0.85], [0, -32]);
  const stageScale = useTransform(smoothProgress, [0, 0.85], [1, 1.04]);

  return (
    <section ref={heroRef} className="hero-section" aria-labelledby="hero-wordmark">
      <GridRails tone="light" />
      <div className="shell hero-shell">
        <div className="hero-top">
          <ScanimationWordmark id="hero-wordmark" />

          <motion.div
            className="hero-disciplines"
            aria-label="Core disciplines"
            style={prefersReduced ? undefined : { opacity: subOpacity, y: subY }}
          >
            {DISCIPLINES.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </motion.div>
        </div>

        <div className="hero-stage">
          <motion.div
            className="hero-col-left"
            style={prefersReduced ? undefined : { opacity: subOpacity, y: subY }}
          >
            <svg
              className="hero-mini-icon"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path
                fill="rgb(153, 153, 153)"
                d="M3 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2H3Z"
                opacity="0.3"
              />
              <rect
                x="2.5"
                y="3"
                width="11"
                height="10"
                rx="2"
                fill="transparent"
                stroke="rgb(153, 153, 153)"
                strokeWidth="1.5"
              />
            </svg>
            <p className="hero-subcopy">
              AI product engineer with{" "}
              <span className="serif-em">strengths</span> in LLM systems and
              product interaction
            </p>
          </motion.div>

          <motion.div
            className="hero-col-center"
            style={prefersReduced ? undefined : { y: stageY, scale: stageScale }}
          >
            <a
              href="/work/jouspace"
              className="hero-mac-stage"
              data-cursor="read"
              aria-label="Open Jouspace flagship case study"
            >
              <div className="hero-mac-screen">
                <img
                  src="/images/sahor-reference-computer.png"
                  alt=""
                  width="1110"
                  height="915"
                  fetchPriority="high"
                  decoding="async"
                />
                {/* Exact sahor.work cursive "hello" stroke draw-on overlay */}
                <div className="hero-hello-overlay" aria-hidden="true">
                  <svg viewBox="0 0 267 97" className="hero-hello-svg">
                    <motion.path
                      d={HELLO_PATH}
                      fill="transparent"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="8.5"
                      transform="translate(5 5)"
                      initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.5, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                </div>
              </div>

            </a>
          </motion.div>

          <motion.div
            className="hero-col-right"
            style={prefersReduced ? undefined : { opacity: subOpacity, y: subY }}
          >
            <svg
              className="hero-mini-icon hero-mini-icon--right"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <circle
                cx="8"
                cy="8"
                r="5.5"
                fill="transparent"
                stroke="rgb(153, 153, 153)"
                strokeWidth="1.5"
              />
              <path
                d="M2.8 8h10.4M8 2.5c1.6 1.5 2.4 3.4 2.4 5.5S9.6 12 8 13.5C6.4 12 5.6 10.1 5.6 8S6.4 4 8 2.5Z"
                fill="transparent"
                stroke="rgb(153, 153, 153)"
                strokeWidth="1.2"
              />
            </svg>
            <p className="hero-subcopy">
              Based in <span className="serif-em">{profile.location}</span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
