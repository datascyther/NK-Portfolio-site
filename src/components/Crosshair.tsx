export function Crosshair() {
  return <span className="crosshair" aria-hidden="true" />;
}

export function CrosshairRow({ position }: { position: "top" | "mid" | "bottom" }) {
  return (
    <div className={`crosshair-row crosshair-row--${position}`} aria-hidden="true">
      <Crosshair />
      <Crosshair />
    </div>
  );
}
