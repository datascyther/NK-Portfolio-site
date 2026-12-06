import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface Segment {
  text: string;
  family: string;
  weight: number;
  italic: boolean;
  tracking: number;
}

const DEFAULT_SEGMENTS: Segment[] = [
  { text: "made", family: "Instrument Serif", weight: 400, italic: true, tracking: -0.045 },
  { text: "withnk", family: "Bricolage Grotesque", weight: 500, italic: false, tracking: -0.075 },
];

const CONFIG = {
  color: "rgb(24, 24, 24)",
  lineSpacing: 2.5,
  lineWeight: 1,
  lineVariation: 0.5,
  lens: 0.11,
  intensity: 0.12,
  speed: 0.36,
  trail: 0.6,
  hoverStretch: 1.5,
  hoverTime: 4,
  scrollStretch: 0.2,
  scrollDissolve: 0.2,
  stretchDistance: 500,
};

const MAX_PIXELS = 6_000_000;

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function clamp01(v: number) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeSmooth(t: number) {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function hash01(index: number, salt: number) {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function fontDecl(seg: Segment, px: number) {
  return `${seg.italic ? "italic " : ""}${seg.weight} ${px}px "${seg.family}", sans-serif`;
}

function segStyle(seg: Segment): React.CSSProperties {
  return {
    fontFamily: `"${seg.family}", sans-serif`,
    fontWeight: seg.weight,
    fontStyle: seg.italic ? "italic" : "normal",
    letterSpacing: `${seg.tracking}em`,
  };
}

interface Glyph {
  ch: string;
  x: number;
  font: string;
}

interface LayoutMetrics {
  width: number;
  height: number;
  fontSize: number;
  baseline: number;
  inkTop: number;
  inkBottom: number;
  glyphs: Glyph[];
  padX: number;
  padY: number;
  padV: number;
  dpr: number;
}

export default function ScanimationWordmark({
  segments = DEFAULT_SEGMENTS,
  id = "hero-wordmark",
}: {
  segments?: Segment[];
  id?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [emRatio, setEmRatio] = useState(4.35);
  const [canvasReady, setCanvasReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  // Auto-fit wordmark edge-to-edge across the container width
  useLayoutEffect(() => {
    let cancelled = false;
    const measure = () => {
      if (cancelled || !headingRef.current || !wrapRef.current) return;
      const el = headingRef.current;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (!fs) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      const wrapRect = wrapRef.current.getBoundingClientRect();
      const scale = wrapRef.current.offsetWidth ? wrapRect.width / wrapRef.current.offsetWidth : 1;
      const nextRatio = r.width / scale / fs;
      if (nextRatio > 0 && Math.abs(nextRatio - emRatio) / emRatio > 0.002) {
        setEmRatio(nextRatio);
      }
    };

    measure();
    if (document.fonts) {
      Promise.all(segments.map((s) => document.fonts.load(fontDecl(s, 100), s.text)))
        .catch(() => undefined)
        .then(() => measure());
    }
    return () => {
      cancelled = true;
    };
  }, [segments, emRatio]);

  // Live 2D Canvas Scanimation / Scatter Engine (mirrors sahor.work Ln component)
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas || reducedMotion) {
      setCanvasReady(false);
      return;
    }

    const ctx = canvas.getContext("2d");
    const measureCtx = document.createElement("canvas").getContext("2d");
    if (!ctx || !measureCtx) return;

    let destroyed = false;
    let metrics: LayoutMetrics | null = null;
    let offscreen: HTMLCanvasElement | null = null;

    let smoothEnergy = new Float32Array(0);
    let hoverAcc = new Float32Array(0);
    let targetEnergy = new Float32Array(0);
    let lensStrength = new Float32Array(0);

    let phase = 0;
    let smoothScroll = 0;
    let rafId = 0;
    let lastTime = 0;
    let inView = true;

    const pointer = { cx: 0, cy: 0, active: false, lastX: null as number | null };

    const getBounds = () => {
      const rect = wrap.getBoundingClientRect();
      return { rect, scale: wrap.offsetWidth ? rect.width / wrap.offsetWidth : 1 };
    };

    const getStripPx = (m: LayoutMetrics) => Math.max(2, Math.round(CONFIG.lineSpacing * m.dpr));
    const getWavePeriod = () => 480 - 420 * CONFIG.speed;

    const computeMetrics = (): LayoutMetrics | null => {
      const heading = headingRef.current;
      const base = baselineRef.current;
      if (!heading || !base) return null;

      const { rect, scale } = getBounds();
      const fontSize = parseFloat(getComputedStyle(heading).fontSize);
      const width = wrap.offsetWidth;
      const height = heading.offsetHeight;
      if (!fontSize || !width || !height) return null;

      const baseline = (base.getBoundingClientRect().top - rect.top) / scale;
      const glyphs: Glyph[] = [];
      const range = document.createRange();

      heading.querySelectorAll<HTMLElement>("[data-seg]").forEach((span) => {
        const segIdx = Number(span.dataset.seg);
        const seg = segments[segIdx];
        const textNode = span.firstChild;
        if (!seg || !textNode || textNode.nodeType !== 3) return;
        const content = textNode.textContent || "";
        let offset = 0;
        for (const ch of Array.from(content)) {
          range.setStart(textNode, offset);
          range.setEnd(textNode, offset + ch.length);
          const gr = range.getBoundingClientRect();
          offset += ch.length;
          if (ch.trim() !== "") {
            glyphs.push({
              ch,
              x: (gr.left - rect.left) / scale,
              font: fontDecl(seg, fontSize),
            });
          }
        }
      });

      let maxAscent = 0;
      let maxDescent = 0;
      for (const g of glyphs) {
        measureCtx.font = g.font;
        const tm = measureCtx.measureText(g.ch);
        maxAscent = Math.max(maxAscent, tm.actualBoundingBoxAscent || 0);
        maxDescent = Math.max(maxDescent, tm.actualBoundingBoxDescent || 0);
      }
      if (!maxAscent) maxAscent = fontSize * 0.75;

      const inkTop = baseline - maxAscent;
      const inkBottom = baseline + maxDescent;
      const scatterAmp = CONFIG.intensity * fontSize;
      const padX = Math.ceil(fontSize * 0.25);
      const padY = Math.ceil(fontSize * 0.3);
      const padV = Math.ceil(
        height * CONFIG.scrollStretch +
          (inkBottom - inkTop) * CONFIG.hoverStretch * 0.45 +
          scatterAmp +
          padY +
          6
      );

      const totalW = width + padX * 2;
      const totalH = height + padV * 2;
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = Math.max(1, Math.min(rawDpr, 2, Math.sqrt(MAX_PIXELS / (totalW * totalH))));

      return {
        width,
        height,
        fontSize,
        baseline,
        inkTop,
        inkBottom,
        glyphs,
        padX,
        padY,
        padV,
        dpr,
      };
    };

    const rasterizeOffscreen = (m: LayoutMetrics) => {
      const off = offscreen || document.createElement("canvas");
      off.width = Math.ceil((m.width + m.padX * 2) * m.dpr);
      off.height = Math.ceil((m.height + m.padY * 2) * m.dpr);
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
      octx.clearRect(0, 0, off.width, off.height);
      octx.fillStyle = CONFIG.color;
      octx.textBaseline = "alphabetic";
      for (const g of m.glyphs) {
        octx.font = g.font;
        octx.fillText(g.ch, m.padX + g.x, m.padY + m.baseline);
      }
      offscreen = off;
    };

    const resizeDisplayCanvas = (m: LayoutMetrics) => {
      const w = m.width + m.padX * 2;
      const h = m.height + m.padV * 2;
      canvas.style.left = `${-m.padX}px`;
      canvas.style.top = `${-m.padV}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.ceil(w * m.dpr);
      canvas.height = Math.ceil(h * m.dpr);
    };

    const drawFrame = () => {
      if (!metrics || !offscreen) return;
      const m = metrics;
      const dpr = m.dpr;
      const stripPx = getStripPx(m);
      const lineWeightPx = clamp(Math.round(CONFIG.lineWeight * dpr), 1, stripPx);
      const ampPx = CONFIG.intensity * m.fontSize * dpr;
      const scrollScale = 1 + CONFIG.scrollStretch * easeSmooth(smoothScroll);

      const inkMid = (m.inkTop + m.inkBottom) / 2;
      const anchorY = (m.inkTop + m.padV) * dpr;
      const midY = (inkMid + m.padV) * dpr;
      const srcTopY = (m.padV - m.padY) * dpr;
      const srcH = offscreen.height;
      const srcW = offscreen.width;
      const count = smoothEnergy.length;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;

      const blit = (sx: number, sw: number, syScale: number, hoverScale: number, dy: number) => {
        if (sw <= 0) return;
        const scaledMid = anchorY + (midY - anchorY) * syScale;
        const destY =
          scaledMid + (anchorY + (srcTopY - anchorY) * syScale - scaledMid) * hoverScale + dy;
        const destH = srcH * syScale * hoverScale;
        ctx.drawImage(offscreen!, sx, 0, sw, srcH, sx, destY, sw, destH);
      };

      let cleanStart = -1;
      const flushClean = (endIdx: number) => {
        if (cleanStart < 0) return;
        const sx = cleanStart * stripPx;
        const ex = Math.min(endIdx * stripPx, srcW);
        blit(sx, ex - sx, scrollScale, 1, 0);
        cleanStart = -1;
      };

      for (let idx = 0; idx < count; idx++) {
        const energy = smoothEnergy[idx];
        if (energy < 0.003) {
          if (cleanStart < 0) cleanStart = idx;
          continue;
        }
        flushClean(idx);

        const e = clamp01(energy);
        const r7 = hash01(idx, 7);
        const minW = clamp(
          Math.round(lineWeightPx * (1 + CONFIG.lineVariation * (r7 * r7 * 2.6 - 0.65))),
          1,
          stripPx
        );
        const sliceW = Math.max(minW, Math.round(stripPx - (stripPx - minW) * e));
        const baseX = idx * stripPx;
        const offsetX = (stripPx - sliceW) * (0.5 + (hash01(idx, 9) - 0.5) * CONFIG.lineVariation);

        const r1 = hash01(idx, 1) * 2 - 1;
        const r2 = hash01(idx, 2);
        const scatterY =
          ampPx * Math.pow(e, 1.4) * (r1 * (0.65 + 0.35 * Math.sin(phase + r2 * 6.283)) + 0.25 * r2);

        ctx.globalAlpha = 1 - 0.3 * e;
        const hoverScale =
          1 + CONFIG.hoverStretch * hoverAcc[idx] * e * (0.35 + 0.65 * hash01(idx, 5));
        const sx = Math.min(baseX + Math.round(offsetX), srcW - 1);
        blit(sx, Math.min(sliceW, srcW - sx), scrollScale, hoverScale, scatterY);
        ctx.globalAlpha = 1;
      }

      flushClean(count);
    };

    const updateField = (px: number, py: number, active: boolean) => {
      if (!metrics) return 0;
      const m = metrics;
      const stripPx = getStripPx(m);
      const lensPx = Math.max(8, CONFIG.lens * m.width);
      const dissolve = CONFIG.scrollDissolve * easeSmooth(smoothScroll);

      let vertWeight = 0;
      if (active) {
        vertWeight = clamp01(1 - Math.max(0, -py, py - m.height) / (m.height * 0.6));
        if (px < -lensPx || px > m.width + lensPx) vertWeight = 0;
      }

      for (let i = 0; i < targetEnergy.length; i++) {
        const cx = ((i + 0.5) * stripPx) / m.dpr - m.padX;
        let hit = 0;
        if (vertWeight > 0) {
          const dist = Math.abs(cx - px) / lensPx;
          if (dist < 1) {
            hit = vertWeight * (0.5 + 0.5 * Math.cos(Math.PI * dist));
          }
        }
        lensStrength[i] = hit;
        targetEnergy[i] = hit > dissolve ? hit : dissolve;
      }

      return vertWeight;
    };

    const schedule = () => {
      if (!destroyed && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const relayout = () => {
      const m = computeMetrics();
      if (!m) return;
      metrics = m;
      rasterizeOffscreen(m);
      resizeDisplayCanvas(m);
      const count = Math.ceil((offscreen?.width || 0) / getStripPx(m));
      if (smoothEnergy.length !== count) {
        smoothEnergy = new Float32Array(count);
        hoverAcc = new Float32Array(count);
        targetEnergy = new Float32Array(count);
        lensStrength = new Float32Array(count);
      }
      drawFrame();
      setCanvasReady(true);
      schedule();
    };

    const tick = (now: number) => {
      rafId = 0;
      if (destroyed || !metrics) return;

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      const targetScroll = clamp(window.scrollY / CONFIG.stretchDistance, 0, 1);
      smoothScroll += (targetScroll - smoothScroll) * (1 - Math.exp(-dt / 0.08));
      if (Math.abs(targetScroll - smoothScroll) < 0.0005) smoothScroll = targetScroll;
      let needsMore = smoothScroll !== targetScroll;

      const { rect, scale } = getBounds();
      const px = (pointer.cx - rect.left) / scale;
      const py = (pointer.cy - rect.top) / scale;

      if (updateField(px, py, pointer.active) > 0.01) {
        if (pointer.lastX !== null) {
          phase += ((px - pointer.lastX) / getWavePeriod()) * Math.PI * 2;
        }
        phase += dt * CONFIG.speed * 1.2;
        pointer.lastX = px;
        needsMore = true;
      } else {
        pointer.lastX = null;
      }

      const rise = 1 - Math.exp(-dt / 0.07);
      const decay = 1 - Math.exp(-dt / CONFIG.trail);

      for (let i = 0; i < smoothEnergy.length; i++) {
        const diff = targetEnergy[i] - smoothEnergy[i];
        smoothEnergy[i] += diff * (diff > 0 ? rise : decay);
        if (Math.abs(targetEnergy[i] - smoothEnergy[i]) > 0.002) {
          needsMore = true;
        } else {
          smoothEnergy[i] = targetEnergy[i];
        }

        const ls = lensStrength[i];
        if (ls > 0.02) {
          const next = Math.min(1, hoverAcc[i] + (dt * ls) / CONFIG.hoverTime);
          if (next !== hoverAcc[i]) {
            hoverAcc[i] = next;
            needsMore = true;
          }
        } else if (hoverAcc[i] > 0) {
          hoverAcc[i] -= hoverAcc[i] * decay;
          if (hoverAcc[i] < 0.002) hoverAcc[i] = 0;
          else needsMore = true;
        }
      }

      if (inView) drawFrame();
      if (needsMore) schedule();
      else lastTime = 0;
    };

    const onPointer = (e: PointerEvent) => {
      pointer.cx = e.clientX;
      pointer.cy = e.clientY;
      pointer.active = true;
      schedule();
    };
    const onPointerOut = () => {
      pointer.active = false;
      schedule();
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onPointerOut();
    };
    const onScroll = () => schedule();
    let resizeRaf = 0;
    const onResize = () => {
      if (!resizeRaf) {
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0;
          relayout();
        });
      }
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("blur", onPointerOut);
    document.documentElement.addEventListener("pointerleave", onPointerOut);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[entries.length - 1].isIntersecting;
              if (inView) schedule();
            },
            { rootMargin: "100% 0px" }
          )
        : null;
    io?.observe(wrap);

    let lastW = -1;
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (wrap.offsetWidth !== lastW) {
              lastW = wrap.offsetWidth;
              relayout();
            }
          })
        : null;
    ro?.observe(wrap);

    if (document.fonts) {
      Promise.all(segments.map((s) => document.fonts.load(fontDecl(s, 100), s.text)))
        .catch(() => undefined)
        .then(() => {
          if (!destroyed) relayout();
        });
      document.fonts.addEventListener?.("loadingdone", relayout);
    } else {
      relayout();
    }

    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("blur", onPointerOut);
      document.documentElement.removeEventListener("pointerleave", onPointerOut);
      io?.disconnect();
      ro?.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", relayout);
    };
  }, [segments, emRatio, reducedMotion]);

  const showCanvas = !reducedMotion && canvasReady;

  return (
    <div ref={wrapRef} className="scanimation-wrap">
      <h1
        id={id}
        aria-label={segments.map(({ text }) => text).join("")}
        ref={headingRef}
        className="scanimation-heading"
        style={{
          fontSize: `min(${100 / emRatio}cqw, 225.49px)`,
          color: showCanvas ? "transparent" : CONFIG.color,
        }}
      >
        {segments.map((seg, i) => (
          <span key={seg.text} data-seg={i} style={segStyle(seg)}>
            {seg.text}
          </span>
        ))}
        <span
          ref={baselineRef}
          aria-hidden="true"
          style={{ display: "inline-block", width: 0, height: 0, verticalAlign: "baseline" }}
        />
      </h1>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="scanimation-canvas"
        style={{ visibility: showCanvas ? "visible" : "hidden" }}
      />
    </div>
  );
}
