import { useEffect, useState } from "react";
import { soundEngine } from "./soundEngine";

export default function SoundToggle({ compact = false }: { compact?: boolean }) {
  const [enabled, setEnabled] = useState(() => soundEngine.isEnabled());

  useEffect(() => soundEngine.subscribe(setEnabled), []);

  return (
    <button
      type="button"
      className={`sound-toggle ${enabled ? "sound-toggle--on" : ""} ${compact ? "sound-toggle--compact" : ""}`}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute ambient sound and UI ticks" : "Enable ambient sound and UI ticks"}
      onClick={() => soundEngine.toggle()}
    >
      <span className="sound-eq" aria-hidden="true">
        <span className="sound-eq-bar sound-eq-bar--1" />
        <span className="sound-eq-bar sound-eq-bar--2" />
        <span className="sound-eq-bar sound-eq-bar--3" />
        <span className="sound-eq-bar sound-eq-bar--4" />
      </span>
      <span className="sound-toggle-label">
        {compact ? (enabled ? "(On)" : "(Sound)") : enabled ? "(Sound: On)" : "(Sound: Off)"}
      </span>
    </button>
  );
}
