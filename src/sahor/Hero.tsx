import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import { CrosshairRow } from "./Crosshair";
import HillBurnCanvas from "./HillBurnCanvas";
import { hasSeenLoader } from "./Loader";
import { profile, stats } from "./portfolioData";
import ScanimationWordmark from "./ScanimationWordmark";
import SoundToggle from "./SoundToggle";

const DISCIPLINES = [
  "+Building AI Products",
  "+Explaining AI Without Hype",
  `+${stats[0].value} Subs · ${stats[1].value} Views`,
  "+Writing From Life",
];

export default function Hero({ intro = false }: { intro?: boolean }) {
  const { reducedMotion: prefersReduced } = useSiteMotion();
  const heroRef = useRef<HTMLElement>(null);
  const quickEnter = !intro || hasSeenLoader();
  const [sculptureHovered, setSculptureHovered] = useState(false);

  const zoomDelay = quickEnter ? 0.04 : 0.2;
  const wordmarkDelay = quickEnter ? 0.08 : 0.28;
  const leftDelay = wordmarkDelay + 0.08;
  const rightDelay = wordmarkDelay + 0.14;

  const { scrollY, scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollY, [0, 2400], [0, 1200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.54, 0.83, 1], [1, 1, 0.22, 0]);
  const imageY = useTransform(scrollY, [0, 420, 780], [0, -56, -102]);
  const imageScale = useTransform(scrollY, [0, 540], [1, 1.1]);
  const detailsOpacity = useTransform(scrollY, [0, 84, 365], [1, 1, 0]);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const sheenX = useMotionValue(50);
  const sheenY = useMotionValue(50);

  const springTiltX = useSpring(tiltX, { stiffness: 340, damping: 30 });
  const springTiltY = useSpring(tiltY, { stiffness: 340, damping: 30 });

  const sheenBg = useMotionTemplate`radial-gradient(260px circle at ${sheenX}% ${sheenY}%, rgba(255, 255, 255, 0.16), transparent 72%)`;

  const onSculptureMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / (r.width || 1)) * 100;
    const py = ((e.clientY - r.top) / (r.height || 1)) * 100;
    const nx = (px - 50) / 50;
    const ny = (py - 50) / 50;

    sheenX.set(px);
    sheenY.set(py);
    tiltY.set(nx * 4.2);
    tiltX.set(-ny * 3.6);
  };

  const onSculptureLeave = () => {
    setSculptureHovered(false);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <section ref={heroRef} className="hero-section" aria-labelledby="hero-wordmark">
      <HillBurnCanvas />

      <motion.div
        className="shell hero-shell"
        style={prefersReduced ? undefined : { y: heroY, opacity: heroOpacity }}
      >
        <div className="hero-top">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: wordmarkDelay, ease: [0.12, 0.23, 0.5, 1] }}
          >
            <ScanimationWordmark id="hero-wordmark" />
          </motion.div>

          <motion.div
            className="hero-disciplines"
            aria-label="Core disciplines"
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.42,
              delay: wordmarkDelay + 0.08,
              ease: [0.44, 0, 0.56, 1],
            }}
          >
            {DISCIPLINES.map((item) => (
              <span key={item} className="hero-discipline-tag">
                {item}
              </span>
            ))}
          </motion.div>
        </div>

        <div className="hero-stage">
          <motion.div
            className="hero-col-left"
            style={prefersReduced ? undefined : { opacity: detailsOpacity }}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: leftDelay, ease: [0.44, 0, 0.56, 1] }}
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
                Building AI products &amp; LLM systems that are{" "}
                <span className="serif-em">useful</span> with your data, not
                extractive of it
              </p>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-col-center"
            style={prefersReduced ? undefined : { y: imageY, scale: imageScale }}
          >
            <div className="hero-sculpture-perspective">
              <motion.figure
                className={`hero-sculpture ${sculptureHovered ? "hero-sculpture--hovered" : ""}`}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setSculptureHovered(true); }}
                onPointerMove={onSculptureMove}
                onPointerLeave={onSculptureLeave}
                style={
                  prefersReduced
                    ? undefined
                    : { rotateX: springTiltX, rotateY: springTiltY }
                }
              >
                <CrosshairRow position="top" active={sculptureHovered} />

                <div className="hero-sculpture-mat">
                  <div className="hero-sculpture-viewport">
                    <motion.div
                      className="hero-sculpture-zoom"
                      initial={
                        prefersReduced
                          ? false
                          : { scale: quickEnter ? 1.04 : 1.1, opacity: 0.94 }
                      }
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        duration: quickEnter ? 0.4 : 0.7,
                        delay: zoomDelay,
                        ease: [0.55, 0, 0.07, 1],
                      }}
                    >
                      <motion.img
                        src="/images/hero-cosmos.jpg"
                        alt="Editorial portrait looking upward into a cobalt-blue sky"
                        width="736"
                        height="920"
                        decoding="async"
                        fetchPriority="high"
                        className="hero-sculpture-img"
                        animate={
                          prefersReduced
                            ? undefined
                            : { scale: sculptureHovered ? 1.035 : 1 }
                        }
                        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </motion.div>

                    {!prefersReduced && (
                      <motion.div
                        className="hero-sculpture-sheen"
                        aria-hidden="true"
                        style={{
                          background: sheenBg,
                          opacity: sculptureHovered ? 1 : 0,
                        }}
                      />
                    )}
                    <div className="hero-sculpture-vignette" aria-hidden="true" />
                  </div>

                  <figcaption className="hero-sculpture-telemetry">
                    <span>{profile.shortName} · {profile.pronouns}</span>
                    <SoundToggle compact />
                  </figcaption>
                </div>

                <CrosshairRow position="bottom" active={sculptureHovered} />
              </motion.figure>
            </div>
          </motion.div>

          <motion.div
            className="hero-col-right"
            style={prefersReduced ? undefined : { opacity: detailsOpacity }}
          >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, delay: rightDelay, ease: [0.44, 0, 0.56, 1] }}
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
                Based in <span className="serif-em">Greater Delhi</span>.
                Explaining AI to 171K+ on YouTube &amp; writing from life
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
