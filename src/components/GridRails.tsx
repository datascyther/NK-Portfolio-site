export default function GridRails({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <div
      className={`grid-rails ${tone === "dark" ? "grid-rails--dark" : ""}`}
      aria-hidden="true"
    >
      <div className="grid-rails-inner">
        <div className="grid-rails-col" />
        <div className="grid-rails-col" />
        <div className="grid-rails-col" />
        <div className="grid-rails-col" />
      </div>
    </div>
  );
}
