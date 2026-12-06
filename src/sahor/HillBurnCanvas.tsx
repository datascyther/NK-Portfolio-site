import { useEffect, useRef } from "react";
import { useSiteMotion } from "./SiteMotion";

const VERT_SRC = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

// Exact sahor.work Sn WebGL2 Hill Burn / Etch Fragment Shader
const FRAG_SRC = `#version 300 es
precision highp float;

uniform sampler2D uHill;
uniform vec2 uRes;
uniform float uP;
uniform float uTime;
uniform vec2 uOrigin;
uniform float uAspect;
uniform float uDMax;
uniform float uEdgeW;
uniform float uRough;
uniform float uEtch;
uniform float uDpr;

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 grad2(vec2 p) {
  float a = 6.2831853 * hash21(p);
  return vec2(cos(a), sin(a));
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = dot(grad2(i), f);
  float b = dot(grad2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(grad2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(grad2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    s += amp * gnoise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    amp *= 0.5;
  }
  return s;
}

float sqr(float v) { return v * v; }
vec4 over(vec4 top, vec4 base) { return top + base * (1.0 - top.a); }

float etchAt(vec2 uv) {
  vec2 o = 3.0 * uDpr / uRes;
  float l = texture(uHill, uv - vec2(o.x, 0.0)).a;
  float r = texture(uHill, uv + vec2(o.x, 0.0)).a;
  float dn = texture(uHill, uv - vec2(0.0, o.y)).a;
  float up = texture(uHill, uv + vec2(0.0, o.y)).a;
  return smoothstep(0.02, 0.16, length(vec2(r - l, up - dn)));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 asp = vec2(uAspect, 1.0);
  vec2 np = uv * asp;
  float d = length((uv - uOrigin) * asp);
  float f = d + uRough * 0.6 * fbm(np * 2.4 + vec2(0.0, uTime * 0.03));
  float pad = 0.45 * uRough + 3.0 * uEdgeW + 0.05;
  float front = mix(-pad, uDMax + pad, uP);
  float x = (f - front) / uEdgeW;
  float inside = 1.0 - smoothstep(-0.35, 0.35, x);

  vec4 tex = texture(uHill, uv);
  float hA = tex.a;
  float land = smoothstep(0.012, 0.18, hA);

  vec4 col = vec4(tex.rgb * hA * inside, hA * inside);

  float ahead = (1.0 - inside) * (1.0 - smoothstep(0.0, 5.0, x));
  col = over(vec4(vec3(0.12), etchAt(uv) * ahead * uEtch * 0.55), col);

  float band = exp(-x * x * 1.6);
  float flick = 0.55 + 0.9 * (fbm(np * 22.0 + vec2(uTime * 0.6, -uTime * 0.4)) + 0.5);
  float grain = hash21(floor(gl_FragCoord.xy / (1.35 * uDpr)) + floor(uTime * 16.0));

  float rim = clamp(exp(-sqr((x - 0.9) / 1.0)) * 0.42, 0.0, 1.0) * land;
  col = over(vec4(vec3(0.22) * rim, rim), col);
  float core = clamp(pow(band, 1.3) * flick, 0.0, 1.0) * land;
  col = over(vec4(vec3(core), core), col);
  float spark = step(0.965, grain) * exp(-sqr((x - 0.3) / 1.5)) * land;
  col = over(vec4(vec3(spark), spark), col);

  outColor = col;
}`;

function createProceduralHillCanvas(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  ctx.clearRect(0, 0, c.width, c.height);

  // Subtle architectural topographic horizon + stipple gradient matching sahor.work Hill
  const grad = ctx.createLinearGradient(0, 120, 0, 512);
  grad.addColorStop(0, "rgba(24, 24, 24, 0.07)");
  grad.addColorStop(0.55, "rgba(24, 24, 24, 0.04)");
  grad.addColorStop(1, "rgba(24, 24, 24, 0.0)");

  ctx.beginPath();
  ctx.moveTo(0, 512);
  for (let x = 0; x <= 1024; x += 8) {
    const nx = x / 1024;
    const arch = Math.sin(nx * Math.PI) * 145;
    const ridge = Math.sin(nx * 9.5) * 14 + Math.cos(nx * 21.0) * 6;
    const y = 330 - arch - ridge;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1024, 512);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Crisp etched contour lines inside the hill
  ctx.strokeStyle = "rgba(24, 24, 24, 0.11)";
  ctx.lineWidth = 1;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 8) {
      const nx = x / 1024;
      const arch = Math.sin(nx * Math.PI) * (145 - k * 24);
      const ridge = Math.sin(nx * 9.5 + k * 0.7) * 12 + Math.cos(nx * 19.0 - k) * 5;
      const y = 335 + k * 22 - arch - ridge;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return c;
}

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("Shader alloc failed");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(info || "Shader compile error");
  }
  return sh;
}

export default function HillBurnCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useSiteMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    let gl: WebGL2RenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let buf: WebGLBuffer | null = null;
    let tex: WebGLTexture | null = null;
    const locs: Record<string, WebGLUniformLocation | null> = {};

    try {
      gl = canvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
      });
      if (!gl) {
        const context = canvas.getContext("2d");
        if (context) {
          const hill = createProceduralHillCanvas();
          canvas.width = hill.width;
          canvas.height = hill.height;
          context.drawImage(hill, 0, 0);
        }
        return;
      }

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      prog = gl.createProgram();
      if (!prog) return;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.bindAttribLocation(prog, 0, "aPos");
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      for (const name of [
        "uHill",
        "uRes",
        "uP",
        "uTime",
        "uOrigin",
        "uAspect",
        "uDMax",
        "uEdgeW",
        "uRough",
        "uEtch",
        "uDpr",
      ]) {
        locs[name] = gl.getUniformLocation(prog, name);
      }

      const hillSource = createProceduralHillCanvas();
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hillSource);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    } catch {
      return;
    }

    let visible = true;
    let rafId = 0;
    let lastTs = 0;
    let timeAcc = 0;
    let targetP = 0;
    let smoothP = 0;
    let velocity = 0;
    const originX = 0.503;
    const originY = 0.55;

    gl.useProgram(prog);
    gl.uniform1i(locs.uHill, 0);
    gl.uniform2f(locs.uOrigin, originX, originY);
    gl.uniform1f(locs.uEdgeW, 0.035);
    gl.uniform1f(locs.uRough, 0.6);
    gl.uniform1f(locs.uEtch, 0.6);

    const render = () => {
      if (!gl || !canvas.width || !canvas.height || document.hidden || !visible) return;
      gl.uniform1f(locs.uP, smoothP);
      gl.uniform1f(locs.uTime, timeAcc);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      if (!gl) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(400_000 / (width * height)));
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;

      const aspect = width / height;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(locs.uRes, w, h);
      gl.uniform1f(locs.uAspect, aspect);
      gl.uniform1f(locs.uDMax, Math.hypot(
        Math.max(originX, 1 - originX) * aspect,
        Math.max(originY, 1 - originY),
      ));
      gl.uniform1f(locs.uDpr, scale);
      render();
    };

    const schedule = () => {
      if (!visible || document.hidden || rafId) return;
      if (!lastTs) lastTs = performance.now();
      rafId = requestAnimationFrame(step);
    };

    const step = (now: number) => {
      rafId = 0;
      if (!visible || document.hidden) {
        lastTs = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const subDt = dt / 4;
      for (let i = 0; i < 4; i++) {
        velocity += (-500 * (smoothP - targetP) - 60 * velocity) * subDt;
        smoothP += velocity * subDt;
      }
      smoothP = Math.max(0, Math.min(1, smoothP));

      const settled = Math.abs(smoothP - targetP) < 0.0005 && Math.abs(velocity) < 0.005;
      if (settled) {
        smoothP = targetP;
        velocity = 0;
        lastTs = 0;
      } else {
        timeAcc += dt;
      }
      render();
      if (!settled) schedule();
    };

    const onScroll = () => {
      const progress = Math.max(0.22, Math.min(1, 0.22 + (window.scrollY / (window.innerHeight * 0.65)) * 0.78));
      if (progress === targetP) return;
      targetP = progress;
      schedule();
    };

    const syncVisibility = () => {
      if (!visible || document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        lastTs = 0;
        return;
      }
      onScroll();
      schedule();
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    });
    intersection.observe(canvas);
    const dimensions = new ResizeObserver(resize);
    dimensions.observe(canvas);
    resize();
    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", syncVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      intersection.disconnect();
      dimensions.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", syncVisibility);
      gl?.deleteTexture(tex);
      gl?.deleteBuffer(buf);
      gl?.deleteVertexArray(vao);
      gl?.deleteProgram(prog);
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [reducedMotion]);

  return reducedMotion ? null : <canvas ref={canvasRef} className="hero-hill-canvas" aria-hidden="true" />;
}
