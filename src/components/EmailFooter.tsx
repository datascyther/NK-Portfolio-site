import { useEffect, useRef, useState, type FormEvent } from "react";
import { profile } from "../data/portfolio";
import { Arrow } from "./Editorial";
import GridRails from "./GridRails";
import SlotLink from "./SlotLink";

const socialLinks = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "YouTube", href: profile.youtube },
  { label: "Substack", href: profile.substack },
  { label: "X", href: profile.x },
  { label: "Instagram", href: profile.instagram },
  { label: "Reddit", href: profile.reddit },
];

export default function EmailFooter() {
  const [copyStatus, setCopyStatus] = useState("");
  const [draftRequested, setDraftRequested] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(copyTimer.current), []);

  async function copyAddress() {
    clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus("Email address copied.");
      copyTimer.current = setTimeout(() => setCopyStatus(""), 3500);
    } catch {
      setCopyStatus("Select the email address to copy it.");
    }
  }

  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = event.currentTarget.elements.namedItem("message") as HTMLTextAreaElement;
    const body = message.value.trim();
    if (!body) {
      message.setCustomValidity("Enter a message before opening the draft.");
      message.reportValidity();
      return;
    }
    setDraftRequested(true);
    window.location.href = `mailto:${profile.email}?subject=Hello%2C%20NK&body=${encodeURIComponent(body)}`;
  }

  return (
    <footer id="contact" className="site-footer" aria-labelledby="contact-title" tabIndex={-1}>
      <GridRails />
      <div className="shell footer-main">
        <h2 id="contact-title" className="footer-tagline">Let’s <em>talk.</em></h2>
        <div className="footer-grid">
          <div className="footer-left">
            <a className="footer-email-link" href={`mailto:${profile.email}`}>{profile.email}<Arrow diagonal /></a>
            <div className="footer-quick">
              <button className="text-link" type="button" onClick={copyAddress}>Copy email</button>
              <a className="text-link" href={profile.resume}>Résumé <Arrow diagonal /></a>
            </div>
            <p className="footer-feedback" role="status">{copyStatus}</p>
          </div>
          <form className="contact-form footer-contact-col" onSubmit={openDraft}>
            <div className="form-field">
              <label htmlFor="contact-message">Your message</label>
              <textarea id="contact-message" name="message" required maxLength={2000} rows={4}
                onInput={(event) => {
                  event.currentTarget.setCustomValidity("");
                  setDraftRequested(false);
                }} />
            </div>
            <div className="form-footer-row">
              <p className="form-status" role="status">
                {draftRequested ? "Draft requested. If your email app didn’t open, use the address above." : "Opens in your email app."}
              </p>
              <button type="submit" className="button button-primary">Open email draft <Arrow diagonal /></button>
            </div>
          </form>
        </div>
        <div className="footer-socials-bar">
          <div className="footer-socials-list" role="group" aria-label="Social links">
            {socialLinks.map(({ label, href }) => (
              <SlotLink key={href} label={label} href={href} target="_blank" rel="noreferrer" parenthesize={false} />
            ))}
          </div>
          <a className="text-link footer-top" href="#top">Back to top <Arrow /></a>
        </div>
      </div>
      <div className="wip-bar">© {new Date().getFullYear()} {profile.fullName}</div>
    </footer>
  );
}
