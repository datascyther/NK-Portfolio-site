import { marqueeItems } from "../data/portfolio";

export default function Marquee() {
  const row = [...marqueeItems, ...marqueeItems];
  return (
    <div
      className="relative border-y border-[color:var(--line)] py-5 overflow-hidden bg-[var(--canvas)]"
      aria-hidden
    >
      <div className="flex whitespace-nowrap animate-marquee w-max will-change-transform">
        {row.map((item, i) => (
          <span key={i} className="flex items-center">
            <span className="text-sm md:text-base uppercase tracking-[0.25em] text-[color:var(--muted)] font-light">
              {item}
            </span>
            <span className="mx-6 md:mx-10 text-[color:var(--accent)]">✦</span>
          </span>
        ))}
      </div>
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 bg-gradient-to-r from-[color:var(--canvas)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 bg-gradient-to-l from-[color:var(--canvas)] to-transparent" />
    </div>
  );
}
