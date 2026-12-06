import { useEffect, useRef, useState, type FormEvent } from "react";
import { profile } from "../data/portfolio";
import { CrosshairRow } from "./Crosshair";
import GridRails from "./GridRails";
import SlotLink from "./SlotLink";

const socialLinks = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "YouTube", href: profile.youtube },
  { label: "Substack", href: profile.substack },
  { label: "x.com", href: profile.x },
];

export default function Contact() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formError, setFormError] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimer = useRef<number | undefined>(undefined);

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormState("error");
      setFormError("Please enter a valid email address.");
      return;
    }

    if (trimmedMessage.length < 4) {
      setFormState("error");
      setFormError("Please type a short message before sending.");
      return;
    }

    setFormError("");
    setFormState("sending");

    const subject = encodeURIComponent(`Hello from ${trimmedEmail}`);
    const body = encodeURIComponent(`From: ${trimmedEmail}\n\n${trimmedMessage}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;

    window.setTimeout(() => {
      setFormState("sent");
    }, 320);
  }

  const sendLabel =
    formState === "sending"
      ? "(Sending)"
      : formState === "sent"
        ? "(Sent)"
        : formState === "error"
          ? "(Try again)"
          : "(Send)";

  return (
    <footer id="contact" className="site-footer" aria-labelledby="contact-title" tabIndex={-1}>
      <GridRails tone="light" />
      <div className="shell footer-main">
        <div className="footer-grid">
          <div className="footer-left">
            {/* Exact sahor.work Figma Selection Bounding Box (moka.obj / phone.obj -> nk.obj) */}
            <div className="figma-obj-wrap" aria-hidden="true">
              <div className="figma-obj-tag">nk.obj</div>
              <div className="figma-obj-box">
                <span className="figma-handle figma-handle--tl" />
                <span className="figma-handle figma-handle--tr" />
                <span className="figma-handle figma-handle--bl" />
                <span className="figma-handle figma-handle--br" />
                <img
                  src="/images/portrait.webp"
                  alt=""
                  className="figma-obj-img"
                  width="196"
                  height="196"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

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
            <div className="contact-box">
              <CrosshairRow position="top" />

              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formState === "error" || formState === "sent") setFormState("idle");
                    }}
                    aria-invalid={formState === "error" && !email.includes("@")}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message">Type your message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    placeholder="Say hello or share what you’re thinking about…"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (formState === "error" || formState === "sent") setFormState("idle");
                    }}
                    aria-invalid={formState === "error" && message.trim().length < 4}
                    required
                  />
                </div>

                {formState === "error" && (
                  <p className="form-error" role="alert">
                    {formError}
                  </p>
                )}

                {formState === "sent" && (
                  <p className="form-status" role="status">
                    Draft opened in your mail client.
                  </p>
                )}

                <div className="form-footer-row">
                  <button
                    type="submit"
                    className={`send-btn send-btn--${formState}`}
                    disabled={formState === "sending"}
                    aria-busy={formState === "sending"}
                  >
                    {sendLabel}
                  </button>
                </div>
              </form>

              <CrosshairRow position="bottom" />
            </div>
          </div>
        </div>

        <div className="footer-hero-wordmark" aria-hidden="true">
          <p className="footer-outline-display">Let’s Talk</p>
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
      </div>

      <div className="wip-bar" data-cursor="wip">
        <span>{profile.fullName} ✤ (WIP 2022 - Present)</span>
      </div>
    </footer>
  );
}
