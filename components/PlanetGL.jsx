"use client";
import { useEffect, useRef, useState } from "react";
import OrbitPlanet from "@/components/OrbitPlanet";

/*
  El logo de Vyntra Orbit renderizado en vivo con un shader WebGL (sin librerías):
  estilo animado y fiel al logo: planeta negro con bandas que giran y contorno de neón blanco, anillo de neón
  blanco con destellos, el círculo violeta del logo, una luna cian y dos chispas con estela.
  Si el navegador no tiene WebGL, se muestra la versión en CSS (OrbitPlanet).
*/

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uTilt;

// Estilo animado, fiel al logo: planeta negro con contorno de neón blanco, anillo de neón blanco,
// círculo violeta del logo y una luna cian. Sombreado de caricatura (pocos tonos, bordes nítidos).
const float R = 0.56;
const float RING = 1.78;   // radio del anillo, en unidades de R
const vec3 WHITE = vec3(1.0, 0.98, 1.0);
const vec3 PURPLE = vec3(0.49, 0.23, 0.93);
const vec3 LAV = vec3(0.77, 0.71, 0.99);
const vec3 CYAN = vec3(0.0, 0.83, 1.0);

float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }
mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c,s,0, -s,c,0, 0,0,1); }
vec3 rotAxis(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
float sphere(vec3 ro, vec3 rd, vec3 c, float r){
  vec3 oc = ro - c; float b = dot(oc, rd); float h = b * b - dot(oc, oc) + r * r;
  if (h < 0.0) return -1.0; return -b - sqrt(h);
}

void main(){
  vec2 uv = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  float t = uTime;
  mat3 S = rotY(uTilt.x) * rotX(uTilt.y);
  vec3 ro = S * vec3(0.0, 0.0, 3.0);
  vec3 rd = S * normalize(vec3(uv * 0.66, -1.0));
  vec3 L = normalize(vec3(-0.6, 0.55, 0.6));

  // eje del anillo inclinado como en el logo, con un vaivén suave
  vec3 n = rotZ(0.62 + 0.06 * sin(t * 0.45)) * rotX(-1.2 + 0.05 * sin(t * 0.33)) * vec3(0.0, 0.0, 1.0);
  vec3 eu = normalize(cross(n, vec3(0.0, 0.0, 1.0)));
  vec3 ev = cross(n, eu);

  // ── fondo: disco oscuro y círculo violeta de neón del logo, estrellas ──
  float rr = length(uv);
  float pulse = 0.85 + 0.15 * sin(t * 1.6);
  float dh = abs(rr - 0.84);
  float ringLogo = smoothstep(0.022, 0.012, dh);
  float halo = ringLogo + exp(-dh * 18.0) * 0.4 * pulse;
  // color premultiplicado: el violeta del logo (#7C3AED) sin saturarse a rosado
  float ha = clamp(halo, 0.0, 1.0);
  float disc = smoothstep(0.84, 0.8, rr) * 0.5;
  vec4 acc = vec4(PURPLE * ha + vec3(0.045, 0.035, 0.07) * disc * (1.0 - ha), max(ha, disc));
  vec2 cell = floor(uv * 30.0); float hs = hash(vec3(cell, 4.0));
  if (hs > 0.95){
    vec2 sp = (cell + 0.5 + (vec2(hash(vec3(cell, 1.0)), hash(vec3(cell, 2.0))) - 0.5) * 0.7) / 30.0;
    float tw = 0.5 + 0.5 * sin(t * (1.5 + hs * 3.0) + hs * 60.0);
    float s = smoothstep(0.012, 0.0, length(uv - sp)) * tw * smoothstep(1.0, 0.6, rr);
    acc.rgb += WHITE * s; acc.a = max(acc.a, s);
  }

  // ── planeta negro con bandas que giran y contorno de neón ──
  float tp = sphere(ro, rd, vec3(0.0), R);
  vec3 pcol = vec3(0.0);
  if (tp > 0.0){
    vec3 sp = ro + rd * tp; vec3 N = sp / R;
    vec3 q = rotAxis(N, n, t * 0.5);
    vec3 lc = vec3(dot(q, eu), dot(q, ev), dot(q, n));
    // bandas nítidas, onduladas, que se ven girar
    float wav = sin(atan(lc.y, lc.x) * 3.0) * 0.08 + (noise(lc * 3.0) - 0.5) * 0.12;
    float b = lc.z + wav;
    float bands = step(0.5, fract(b * 2.6));
    vec3 col = mix(vec3(0.02, 0.018, 0.03), vec3(0.075, 0.06, 0.12), bands);
    // manchas que pasan al girar
    float spot = smoothstep(0.32, 0.26, length(lc - normalize(vec3(0.7, 0.3, 0.15))));
    float spot2 = smoothstep(0.2, 0.15, length(lc - normalize(vec3(-0.5, 0.6, -0.4))));
    col = mix(col, vec3(0.14, 0.1, 0.24), max(spot, spot2 * 0.8));
    // luz de caricatura: dos tonos + brillo en forma de medialuna
    float ndl = dot(N, L);
    col *= mix(0.45, 1.0, smoothstep(0.05, 0.12, ndl));
    float glint = smoothstep(0.965, 0.975, dot(N, normalize(L - rd * 0.3)));
    col += WHITE * glint * 0.55;
    // contorno grueso de neón blanco, como el trazo del logo
    float fr = 1.0 - max(dot(N, -rd), 0.0);
    float stroke = smoothstep(0.62, 0.7, fr);
    col = mix(col, WHITE, stroke);
    col += LAV * smoothstep(0.4, 0.62, fr) * 0.25;
    pcol = col;
  }

  // ── luna cian ──
  float ma = t * 0.6;
  vec3 mc = R * 2.9 * (cos(ma) * rotAxis(eu, ev, 0.25) + sin(ma) * rotAxis(ev, eu, -0.1));
  float mr = 0.075;
  float tm = sphere(ro, rd, mc, mr);
  vec3 mcol = vec3(0.0);
  if (tm > 0.0){
    vec3 N = (ro + rd * tm - mc) / mr;
    vec3 col = mix(vec3(0.0, 0.45, 0.62), CYAN, smoothstep(0.0, 0.15, dot(N, L)));
    col += WHITE * smoothstep(0.9, 0.93, dot(N, L)) * 0.7;
    col = mix(col, vec3(0.75, 0.97, 1.0), smoothstep(0.7, 0.8, 1.0 - max(dot(N, -rd), 0.0)));
    mcol = col;
  }

  // ── anillo: línea de neón blanca, con destellos que corren alrededor ──
  float dn = dot(rd, n);
  float tr = abs(dn) > 1e-4 ? -dot(ro, n) / dn : -1.0;
  float ra = 0.0; vec3 rcol = vec3(0.0);
  if (tr > 0.0){
    vec3 p = ro + rd * tr; float r = length(p) / R;
    float ang = atan(dot(p, ev), dot(p, eu));
    float core = smoothstep(0.085, 0.045, abs(r - RING));
    float inner = smoothstep(0.03, 0.012, abs(r - (RING - 0.24))) * 0.55;
    float glow = exp(-abs(r - RING) * 9.0) * 0.45;
    float dash = smoothstep(0.75, 1.0, sin(ang * 6.0 - t * 2.2)) * smoothstep(0.2, 0.0, abs(r - RING));
    rcol = WHITE * (core + inner) + LAV * glow + WHITE * dash * 0.9;
    ra = clamp(core + inner + glow * 0.8 + dash * 0.6, 0.0, 1.0);
    if (ra > 0.0) rcol /= max(ra, 1e-3);
  }

  // ── composición por profundidad ──
  float d1 = tp > 0.0 ? tp : -1.0, d2 = tm > 0.0 ? tm : -1.0, d3 = ra > 0.002 ? tr : -1.0;
  for (int k = 0; k < 3; k++){
    float far = max(d1, max(d2, d3));
    if (far <= 0.0) break;
    if (far == d1){ acc = vec4(pcol, 1.0); d1 = -1.0; }
    else if (far == d2){ acc = vec4(mcol, 1.0); d2 = -1.0; }
    else { acc = vec4(rcol * ra, ra) + acc * (1.0 - ra); d3 = -1.0; }
  }

  // resplandor blanco del planeta y cian de la luna
  if (tp < 0.0){
    vec3 oc = -ro; float bb = dot(oc, rd); float dmin = length(oc - rd * bb);
    float g = exp(-(dmin - R) * 20.0) * 0.75 * pulse + exp(-(dmin - R) * 5.0) * 0.18;
    acc.rgb += mix(LAV, WHITE, exp(-(dmin - R) * 25.0)) * g; acc.a = max(acc.a, clamp(g, 0.0, 1.0));
  }
  if (tm < 0.0){
    vec3 oc = mc - ro; float bb = dot(oc, rd);
    if (bb > 0.0 && !(tp > 0.0 && tp < bb)){ float dm = length(oc - rd * bb); float g = exp(-(dm - mr) * 35.0) * 0.7; acc.rgb += CYAN * g; acc.a = max(acc.a, clamp(g, 0.0, 1.0)); }
  }

  // dos chispas blancas con estela en otras órbitas; se esconden detrás del planeta
  for (int i = 0; i < 2; i++){
    float fi = float(i);
    vec3 su = rotAxis(eu, n, 0.9 + fi * 2.2), sv = rotAxis(rotAxis(ev, eu, 0.55 - fi * 1.1), n, 0.9 + fi * 2.2);
    float rad = R * (2.3 + fi * 0.8);
    for (int k = 0; k < 16; k++){
      float fk = float(k);
      float an = t * (0.9 - fi * 0.3) - fk * 0.025 + fi * 3.0;
      vec3 pos = rad * (cos(an) * su + sin(an) * sv);
      vec3 op = pos - ro; float bb = dot(op, rd);
      if (bb <= 0.0 || (tp > 0.0 && tp < bb)) continue;
      float dm = length(op - rd * bb);
      float g = k == 0 ? smoothstep(0.016, 0.004, dm) * 1.4 + exp(-dm * 50.0) * 0.3 : smoothstep(0.009, 0.0, dm) * 0.35 * (1.0 - fk / 16.0);
      acc.rgb += WHITE * g; acc.a = max(acc.a, clamp(g, 0.0, 1.0));
    }
  }

  gl_FragColor = vec4(min(acc.rgb, vec3(1.0)), clamp(acc.a, 0.0, 1.0));
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

export default function PlanetGL() {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { setFailed(true); return; }
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) {
      console.warn("PlanetGL:", e);
      setFailed(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uTilt = gl.getUniformLocation(prog, "uTilt");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.25 : 1.6);
      const w = Math.round(canvas.clientWidth * dpr);
      if (canvas.width !== w) { canvas.width = w; canvas.height = w; }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);

    const target = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 0.5;
      target.y = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf;
    const start = performance.now();
    const draw = (now) => {
      tilt.x += (target.x - tilt.x) * 0.05;
      tilt.y += (target.y - tilt.y) * 0.05;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduce ? 12 : (now - start) / 1000 + 12);
      gl.uniform2f(uTilt, tilt.x, tilt.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now) => {
      if (visible && !document.hidden) draw(now);
      raf = requestAnimationFrame(loop);
    };
    // Con movimiento reducido se dibuja un solo cuadro, y se vuelve a dibujar si cambia el tamaño.
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(performance.now()); });
    ro.observe(canvas);
    if (reduce) draw(performance.now());
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  if (failed) return <OrbitPlanet />;

  return (
    <div className="pg" aria-hidden="true">
      <canvas ref={ref} className="pg-canvas" />
      <div className="op-pill">
        <span className="op-live" />
        Software · IA · Web
      </div>
    </div>
  );
}
