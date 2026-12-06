import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useSiteMotion } from "./SiteMotion";
import { CrosshairRow } from "./Crosshair";
import { profile } from "./portfolioData";
import SlotLink from "./SlotLink";

const socialLinks = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "YouTube", href: profile.youtube },
  { label: "Instagram", href: profile.instagram },
  { label: "Substack", href: profile.substack },
  { label: "x.com", href: profile.x },
];

export default function Contact() {
  const { reducedMotion: prefersReduced } = useSiteMotion();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState<{ field: "email" | "message"; text: string } | null>(null);
  const [draftRequested, setDraftRequested] = useState(false);
  const emailField = useRef<HTMLInputElement>(null);
  const messageField = useRef<HTMLTextAreaElement>(null);
  const [formActive, setFormActive] = useState(false);
  const [formHovered, setFormHovered] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<number | undefined>(undefined);

  // Interactive Figma nk.obj selection box magnetic drift + live coordinate tag
  const [objCoords, setObjCoords] = useState<string>("nk.obj");
  const objX = useMotionValue(0);
  const objY = useMotionValue(0);
  const sObjX = useSpring(objX, { stiffness: 380, damping: 28 });
  const sObjY = useSpring(objY, { stiffness: 380, damping: 28 });

  const titleRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: titleRef,
    offset: ["start end", "end 0.94"],
  });
  const talkY = useTransform(scrollYProgress, [0, 1], [64, 0]);
  const talkScale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function handleCopyEmail() {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyState("copied");
      copyTimer.current = window.setTimeout(() => setCopyState("idle"), 2400);
    } catch {
      setCopyState("failed");
    }
  }

  function onObjMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = Math.round(((e.clientX - (r.left + r.width / 2)) / (r.width / 2 || 1)) * 6);
    const dy = Math.round(((e.clientY - (r.top + r.height / 2)) / (r.height / 2 || 1)) * 6);
    objX.set(dx);
    objY.set(dy);
    setObjCoords(`nk.obj · ${196 + dx}×${196 + dy}`);
  }

  function onObjLeave() {
    objX.set(0);
    objY.set(0);
    setObjCoords("nk.obj");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError({ field: "email", text: "Please enter a valid email address." });
      emailField.current?.focus();
      return;
    }

    if (trimmedMessage.length < 4) {
      setFormError({ field: "message", text: "Please type a short message before sending." });
      messageField.current?.focus();
      return;
    }

    setFormError(null);
    setDraftRequested(true);
    const subject = encodeURIComponent(`Hello from ${trimmedEmail}`);
    const body = encodeURIComponent(`From: ${trimmedEmail}\n\n${trimmedMessage}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }

  const crosshairsLit = formActive || formHovered;

  return (
    <footer
      id="contact"
      className="site-footer"
      aria-labelledby="contact-title"
      tabIndex={-1}
    >
      <div className="shell footer-main">
        <div className="footer-grid">
          <div className="footer-left">
            <motion.div
              className="figma-obj-wrap"
              aria-hidden="true"
              onPointerMove={onObjMove}
              onPointerLeave={onObjLeave}
              style={prefersReduced ? undefined : { x: sObjX, y: sObjY }}
            >
              <div className="figma-obj-tag">{objCoords}</div>
              <div className="figma-obj-box">
                <span className="figma-handle figma-handle--tl" />
                <span className="figma-handle figma-handle--tr" />
                <span className="figma-handle figma-handle--bl" />
                <span className="figma-handle figma-handle--br" />
                <img
                  src="/images/nk-obj-field-computer.jpg"
                  alt=""
                  className="figma-obj-img"
                  width="736"
                  height="920"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </motion.div>

            <div className="footer-tagline-block">
              <h2 id="contact-title" className="footer-tagline">
                If you’ve scrolled this far,
                <br />
                we should probably talk.
              </h2>

              <div className="footer-email-row">
                <button
                  type="button"
                  className="footer-email-btn"
                  data-cursor={copyState === "copied" ? "copied" : "copy"}
                  onClick={handleCopyEmail}
                  aria-label={`Copy email address ${profile.email}`}
                >
                  {profile.email}
                </button>
                <span className="footer-copy-hint" role="status" aria-live="polite">
                  {copyState === "copied"
                    ? "(Copied)"
                    : copyState === "failed"
                      ? "(Select to copy)"
                      : ""}
                </span>
              </div>
            </div>
          </div>

          <div className="footer-contact-col">
            <div
              className={`contact-box ${crosshairsLit ? "contact-box--active" : ""}`}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setFormHovered(true); }}
              onPointerLeave={() => setFormHovered(false)}
              onFocusCapture={() => setFormActive(true)}
              onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setFormActive(false);
                }
              }}
            >
              <CrosshairRow position="top" active={crosshairsLit} />

              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    ref={emailField}
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formError?.field === "email") setFormError(null);
                      setDraftRequested(false);
                    }}
                    aria-invalid={formError?.field === "email"}
                    aria-describedby={formError?.field === "email" ? "contact-form-error" : undefined}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">Type your message</label>
                  <textarea
                    ref={messageField}
                    id="contact-message"
                    name="message"
                    placeholder="Say hello or share what you’re thinking about…"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (formError?.field === "message") setFormError(null);
                      setDraftRequested(false);
                    }}
                    aria-invalid={formError?.field === "message"}
                    aria-describedby={formError?.field === "message" ? "contact-form-error" : undefined}
                    required
                  />
                </div>

                {formError && (
                  <p id="contact-form-error" className="form-error" role="alert">
                    {formError.text}
                  </p>
                )}

                {draftRequested && (
                  <p className="form-status" role="status">
                    Continue in your email app to send your message.
                  </p>
                )}

                <div className="form-footer-row">
                  <motion.button
                    type="submit"
                    className={`send-btn${formError ? " send-btn--error" : ""}`}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 520, damping: 30 }}
                  >
                    Open email draft
                  </motion.button>
                </div>
              </form>

              <CrosshairRow position="bottom" active={crosshairsLit} />
            </div>
          </div>
        </div>

        <div ref={titleRef}>
          <motion.div
            className="footer-hero-wordmark"
            style={prefersReduced ? undefined : { y: talkY, scale: talkScale }}
          >
            <button
              type="button"
              className="footer-outline-display"
              data-cursor={copyState === "copied" ? "copied" : "copy"}
              onClick={handleCopyEmail}
              aria-label="Let’s Talk. Copy email address"
            >
              Let’s Talk
            </button>
          </motion.div>
        </div>

        <div className="footer-socials-bar">
          <div className="footer-socials-list">
            <span className="footer-socials-label">Socials:</span>
            {socialLinks.map(({ label, href }) => (
              <SlotLink
                key={href}
                label={label}
                href={href}
                target="_blank"
                rel="noreferrer"
              />
            ))}
            <SlotLink
              label="Résumé"
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
            />
          </div>

          <SlotLink label="Top" href="#top" />
        </div>

        <p className="footer-signature">{profile.fullName}</p>
      </div>
    </footer>
  );
}
