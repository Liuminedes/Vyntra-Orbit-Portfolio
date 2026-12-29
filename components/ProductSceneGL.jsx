"use client";
import { useEffect, useRef, useState } from "react";
import { FaWhatsapp, FaInstagram, FaFacebookMessenger } from "react-icons/fa";
import ProductScene from "@/components/ProductScene";

/*
  Escenas de producto en WebGL (sin librerías), con el mismo estilo animado del planeta del inicio:
  objetos con volumen, luz de dos tonos, contorno de neón y el color de cada producto.
  Cada escena es una función map() en GLSL que se arma con piezas simples (esferas, cajas redondeadas,
  cilindros, toros). Solo se anima mientras se ve. Sin WebGL se usa la escena en CSS (ProductScene).
*/

const PRELUDE = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uTilt;
#define PI 3.14159265
float CAMA;        // ángulo de la cámara (para que piezas miren al frente)
float EM;          // distancia mínima a las piezas que brillan (para su resplandor)
mat2 r2(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdSphere(vec3 p, float r){ return length(p) - r; }
float sdRBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
float sdRCyl(vec3 p, float r, float h, float rr){ vec2 d = vec2(length(p.xz) - r + rr, abs(p.y) - h + rr); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - rr; }
float sdTorus(vec3 p, vec2 t){ vec2 q = vec2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
float sdCapsule(vec3 p, vec3 a, vec3 b, float r){ vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
vec2 U(vec2 a, vec2 b){ return a.x < b.x ? a : b; }
float glowPart(float d){ EM = min(EM, d); return d; }
// base flotante: disco oscuro con borde de neón (id 1)
vec2 basePlate(vec3 p){ return vec2(sdRCyl(p - vec3(0.0, -0.12, 0.0), 2.05, 0.12, 0.08), 1.0); }
`;

// Bucle común: cámara, recorrido del rayo, luz de caricatura, contorno y resplandor
const MAIN = `
vec3 normalAt(vec3 p){
  vec2 e = vec2(0.002, -0.002);
  return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}
void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
  float t = uTime;
  float a = 0.62 + uTilt.x * 0.5 + sin(t * 0.25) * 0.12;
  CAMA = a;
  vec3 ro = vec3(sin(a) * 4.75, 2.65 - uTilt.y * 0.9, cos(a) * 4.75);
  vec3 ta = vec3(0.0, 0.7, 0.0);
  vec3 cw = normalize(ta - ro), cu = normalize(cross(cw, vec3(0.0, 1.0, 0.0))), cv = cross(cu, cw);
  vec3 rd = normalize(uv.x * cu + uv.y * cv + 2.05 * cw);

  EM = 1e9;
  float tt = 0.0, md = 1e9; vec2 h = vec2(1e9, 0.0); bool hit = false;
  for (int i = 0; i < 72; i++){
    vec3 p = ro + rd * tt; h = map(p);
    md = min(md, h.x);
    if (h.x < 0.0015){ hit = true; break; }
    tt += h.x * 0.95;
    if (tt > 9.5) break;
  }
  float em = EM;
  vec4 col = vec4(0.0);
  // halo suave del color del producto detrás de la escena
  vec2 fc = gl_FragCoord.xy / uRes;
  float edge = smoothstep(0.0, 0.18, min(min(fc.x, 1.0 - fc.x), min(fc.y, 1.0 - fc.y)));
  float bgG = exp(-length(uv - vec2(0.0, 0.05)) * 2.4) * 0.35 * edge;
  col = vec4(ACC * bgG, bgG);

  if (hit){
    vec3 p = ro + rd * tt; vec3 n = normalAt(p);
    vec3 L = normalize(vec3(-0.45, 0.85, 0.35));
    float dif = dot(n, L);
    float sh = 1.0;
    if (dif > 0.0){ float s = 0.04; for (int i = 0; i < 12; i++){ float d = map(p + n * 0.01 + L * s).x; if (d < 0.002){ sh = 0.0; break; } s += clamp(d, 0.06, 0.4); if (s > 4.0) break; } }
    float tone = mix(0.5, 1.0, smoothstep(0.0, 0.06, dif) * sh);
    tone = mix(tone, 0.72, step(0.0, dif) * (1.0 - sh) * 0.6);
    vec3 alb = mat(h.y, p, n);
    vec3 c = alb * tone + alb * vec3(0.12, 0.1, 0.22);
    c += vec3(1.0) * smoothstep(0.9, 0.94, dot(reflect(-L, n), -rd)) * 0.45 * sh;
    float fr = 1.0 - max(dot(n, -rd), 0.0);
    c = mix(c, mix(ACC, vec3(1.0), 0.55), smoothstep(0.7, 0.8, fr) * 0.8);
    c += emis(h.y, p);
    col = vec4(c, 1.0);
  } else {
    // contorno de neón en la silueta de cada objeto
    float o = smoothstep(0.03, 0.012, md);
    col.rgb = mix(col.rgb, mix(ACC, vec3(1.0), 0.45), o); col.a = max(col.a, o);
  }
  // resplandor de las piezas que brillan
  float g = exp(-em * 16.0) * 0.55;
  col.rgb += EMC * g; col.a = max(col.a, clamp(g, 0.0, 1.0));
  gl_FragColor = vec4(min(col.rgb, vec3(1.0)), clamp(col.a, 0.0, 1.0));
}
`;

// ── Orbix: el logo de Orbix como núcleo; los canales (WhatsApp, Instagram, Messenger) en red con él ──
const ORBIX = `
const vec3 ACC = vec3(0.55, 0.36, 0.96);
const vec3 EMC = vec3(0.45, 0.85, 1.0);
const vec3 CORE = vec3(0.0, 1.42, 0.0);
vec3 podPos(float k){ float a = k * 2.094 + uTime * 0.3; return vec3(cos(a) * 1.5, 0.55 + sin(uTime * 1.6 + k * 2.0) * 0.07, sin(a) * 1.5); }
float sdTri(vec2 p, vec2 p0, vec2 p1, vec2 p2){
  vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2, v0 = p - p0, v1 = p - p1, v2 = p - p2;
  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
// el logo mira a la cámara y se mece un poco: aro de chat con su cola, punto lila al centro y punto cian
vec3 logoSpace(vec3 p){ vec3 q = p - CORE; q.y -= sin(uTime * 1.2) * 0.05; q.xz *= r2(CAMA + sin(uTime * 0.7) * 0.45); return q; }
vec2 map(vec3 p){
  vec2 r = basePlate(p);
  vec3 q = logoSpace(p);
  const float R = 0.6;
  float ring = length(vec2(length(q.xy) - R, q.z)) - 0.1;
  float d2 = sdTri(q.xy, vec2(-0.68, -0.71) * R, vec2(-0.97, -1.26) * R, vec2(-0.26, -0.97) * R);
  float dz = abs(q.z) - 0.07;
  float tail = min(max(d2, dz), 0.0) + length(max(vec2(d2, dz), 0.0)) - 0.03;
  r = U(r, vec2(min(ring, tail), 2.0));
  r = U(r, vec2(sdSphere(q, 0.17), 10.0));
  r = U(r, vec2(glowPart(sdSphere(q - vec3(0.71, 0.71, 0.0) * R, 0.16)), 4.0));
  vec3 pp0 = podPos(0.0), pp1 = podPos(1.0), pp2 = podPos(2.0);
  for (int k = 0; k < 3; k++){
    float fk = float(k);
    vec3 pp = k == 0 ? pp0 : (k == 1 ? pp1 : pp2);
    vec3 pn = k == 0 ? pp1 : (k == 1 ? pp2 : pp0);
    // el bloque mira de frente a la cámara (giro y cabeceo) para que su logo calce encima
    vec3 b = p - pp; b.xz *= r2(CAMA); b.yz *= r2(0.42);
    r = U(r, vec2(sdRBox(b, vec3(0.3, 0.3, 0.07), 0.12), 5.0 + fk));
    // red: cada canal enlazado con el núcleo y con el siguiente canal, con mensajes que van y vienen
    r = U(r, vec2(sdCapsule(p, pp, CORE, 0.012), 9.0));
    r = U(r, vec2(sdCapsule(p, pp, pn, 0.009), 9.0));
    float s = fract(uTime * 0.55 + fk / 3.0), s2 = fract(uTime * 0.4 + fk / 3.0 + 0.5);
    r = U(r, vec2(glowPart(sdSphere(p - mix(pp, CORE, s), 0.06)), 8.0));
    r = U(r, vec2(glowPart(sdSphere(p - mix(CORE, pp, s2), 0.045)), 11.0));
    r = U(r, vec2(glowPart(sdSphere(p - mix(pp, pn, fract(uTime * 0.3 + fk * 0.33)), 0.04)), 11.0));
  }
  return r;
}
vec3 mat(float id, vec3 p, vec3 n){
  if (id < 1.5) return vec3(0.07, 0.06, 0.11);
  if (id < 2.5) return vec3(0.55, 0.36, 0.96);
  if (id < 4.5) return vec3(0.0, 0.83, 1.0);
  if (id < 5.5) return vec3(0.15, 0.83, 0.4);
  if (id < 6.5) return mix(vec3(1.0, 0.62, 0.15), vec3(0.85, 0.16, 0.62), smoothstep(0.3, 0.85, p.y));
  if (id < 7.5) return mix(vec3(0.0, 0.6, 1.0), vec3(0.65, 0.25, 1.0), smoothstep(0.3, 0.85, p.y));
  if (id > 9.5 && id < 10.5) return vec3(0.77, 0.71, 0.99);
  return vec3(1.0);
}
vec3 emis(float id, vec3 p){
  if (id < 1.5){
    vec3 c = ACC * smoothstep(1.9, 2.02, length(p.xz)) * step(-0.06, p.y) * 1.2;
    // la base es una red: rayos, dos anillos, nodos y pulsos que salen del centro
    float rr = length(p.xz), f = atan(p.z, p.x) / (2.0 * PI) * 12.0;
    float id12 = floor(f + 0.5);
    float wa = abs(fract(f + 0.5) - 0.5) * (2.0 * PI / 12.0) * rr;
    float on = step(-0.02, p.y) * step(0.3, rr) * step(rr, 1.85);
    float lines = max(smoothstep(0.022, 0.006, wa), max(smoothstep(0.022, 0.006, abs(rr - 0.9)), smoothstep(0.022, 0.006, abs(rr - 1.55)))) * on;
    float nodes = smoothstep(0.075, 0.05, length(vec2(wa, min(abs(rr - 0.9), abs(rr - 1.55))))) * on;
    float pulse = smoothstep(0.8, 1.0, sin(rr * 5.0 - uTime * 3.0 + fract(sin(id12 * 12.9898) * 43758.5) * 6.28));
    c += (ACC * 0.4 + EMC * pulse * 0.9) * lines + mix(ACC, EMC, 0.5) * nodes * 0.9;
    return c;
  }
  if (id < 2.5) return ACC * 0.35;
  if (id < 4.5) return EMC * 0.8;
  if (id > 7.5 && id < 8.5) return vec3(1.0) * 0.8;
  if (id > 8.5 && id < 9.5) return ACC * 0.6;
  if (id > 9.5 && id < 10.5) return vec3(0.77, 0.71, 0.99) * (0.35 + 0.2 * sin(uTime * 2.0));
  if (id > 10.5) return EMC * 0.9;
  return vec3(0.0);
}
`;

// ── Revvo: el carro girando sobre la tarima de la vitrina ──
const REVVO = `
const vec3 ACC = vec3(0.98, 0.57, 0.24);
const vec3 EMC = vec3(1.0, 0.85, 0.45);
vec2 map(vec3 p){
  vec2 r = basePlate(p);
  r = U(r, vec2(sdRCyl(p - vec3(0.0, 0.06, 0.0), 1.6, 0.07, 0.05), 2.0));
  vec3 q = p - vec3(0.0, 0.14, 0.0); q.xz *= r2(uTime * 0.5);
  r = U(r, vec2(sdRBox(q - vec3(0.0, 0.42, 0.0), vec3(1.05, 0.22, 0.5), 0.16), 3.0));
  r = U(r, vec2(sdRBox(q - vec3(-0.12, 0.78, 0.0), vec3(0.55, 0.2, 0.43), 0.16), 4.0));
  vec3 w = vec3(abs(q.x) - 0.62, q.y - 0.22, abs(q.z) - 0.5);
  r = U(r, vec2(sdRCyl(w.xzy, 0.22, 0.09, 0.04), 5.0));
  vec3 hl = vec3(q.x - 1.06, q.y - 0.45, abs(q.z) - 0.3);
  r = U(r, vec2(glowPart(sdSphere(hl, 0.07)), 6.0));
  vec3 tl = vec3(q.x + 1.07, q.y - 0.47, abs(q.z) - 0.32);
  r = U(r, vec2(sdSphere(tl, 0.06), 7.0));
  return r;
}
vec3 mat(float id, vec3 p, vec3 n){
  if (id < 1.5) return vec3(0.08, 0.06, 0.07);
  if (id < 2.5) return vec3(0.15, 0.12, 0.13);
  if (id < 3.5) return vec3(0.98, 0.5, 0.15);
  if (id < 4.5) return vec3(0.12, 0.18, 0.3);
  if (id < 5.5) return length(vec2(n.x, n.y)) < 0.5 ? vec3(0.55) : vec3(0.05);
  if (id < 6.5) return vec3(1.0, 0.93, 0.6);
  if (id < 7.5) return vec3(0.95, 0.15, 0.15);
  return vec3(0.2, 0.85, 0.45);
}
vec3 emis(float id, vec3 p){
  if (id < 1.5) return ACC * smoothstep(1.9, 2.02, length(p.xz)) * step(-0.06, p.y) * 1.2;
  if (id < 2.5){ float an = atan(p.z, p.x); return ACC * smoothstep(0.7, 1.0, sin(an * 10.0 - uTime * 2.0)) * smoothstep(1.4, 1.55, length(p.xz)) * 0.9; }
  if (id > 3.5 && id < 4.5) return vec3(0.2, 0.35, 0.6) * 0.35;
  if (id > 5.5 && id < 6.5) return EMC;
  if (id > 6.5 && id < 7.5) return vec3(1.0, 0.2, 0.2) * 0.8;
  if (id > 7.5) return vec3(0.2, 0.9, 0.45) * 0.7;
  return vec3(0.0);
}
`;

// ── SyncDealer: al frente la impresora sacando el recibo; atrás las torres de comisiones creciendo ──
const SYNC = `
const vec3 ACC = vec3(0.2, 0.83, 0.6);
const vec3 EMC = vec3(1.0, 0.8, 0.3);
const vec3 PR = vec3(0.05, 0.32, 0.95);
float paperH(){ float ph = fract(uTime * 0.3); return smoothstep(0.0, 0.5, ph) * (1.0 - smoothstep(0.88, 1.0, ph)); }
vec2 map(vec3 p){
  vec2 r = basePlate(p);
  float grow = smoothstep(0.0, 0.6, fract(uTime * 0.18));
  for (int k = 0; k < 4; k++){
    float fk = float(k);
    float hgt = (0.5 + fk * 0.2) * (0.6 + 0.4 * grow);
    // en fila detrás del recibo, de izquierda a derecha vistas desde la cámara
    vec3 c = vec3(-0.4, hgt, -0.85) + vec3(0.81, 0.0, -0.58) * (fk - 1.5) * 0.85;
    r = U(r, vec2(sdRCyl(p - c, 0.27, hgt, 0.03), 2.0));
  }
  vec3 cq = p - vec3(-1.45, 1.95 + sin(uTime * 1.5) * 0.1, -0.3); cq.xz *= r2(uTime * 2.2);
  r = U(r, vec2(glowPart(sdRCyl(cq.xzy, 0.36, 0.055, 0.03)), 3.0));
  vec3 q = p - PR; q.xz *= r2(CAMA);
  r = U(r, vec2(sdRBox(q, vec3(0.62, 0.32, 0.36), 0.1), 4.0));
  float h = paperH();
  r = U(r, vec2(sdRBox(q - vec3(0.0, 0.3 + h * 0.5, 0.02), vec3(0.42, 0.02 + h * 0.5, 0.012), 0.008), 5.0));
  return r;
}
vec3 mat(float id, vec3 p, vec3 n){
  if (id < 1.5) return vec3(0.05, 0.08, 0.07);
  if (id < 2.5) return mix(vec3(0.95, 0.68, 0.15), vec3(0.75, 0.45, 0.08), step(0.5, fract(p.y * 9.0)) * step(abs(n.y), 0.5));
  if (id < 3.5) return vec3(1.0, 0.78, 0.25);
  if (id < 4.5) return vec3(0.13, 0.16, 0.22);
  // recibo: encabezado verde y renglones impresos que suben con el papel
  vec3 q = p - PR; q.xz *= r2(CAMA);
  float top = 0.32 + paperH();
  float y = top - q.y;
  vec3 c = vec3(0.97);
  c = mix(c, vec3(0.2, 0.78, 0.55), step(0.04, y) * step(y, 0.14) * step(abs(q.x), 0.34));
  float line = step(0.5, fract(y * 12.0)) * step(0.22, y) * step(abs(q.x + 0.06 * step(0.5, fract(y * 6.0))), 0.3);
  return mix(c, vec3(0.62, 0.66, 0.72), line * 0.7);
}
vec3 emis(float id, vec3 p){
  if (id < 1.5) return ACC * smoothstep(1.9, 2.02, length(p.xz)) * step(-0.06, p.y) * 1.2;
  if (id > 2.5 && id < 3.5) return EMC * 0.35;
  if (id > 3.5 && id < 4.5){ vec3 q = p - PR; q.xz *= r2(CAMA); return ACC * step(0.2, q.y) * step(abs(q.z), 0.2) * step(abs(q.x), 0.5) * 0.9 + ACC * smoothstep(0.035, 0.0, length(q.xy - vec2(0.45, 0.05))) * step(0.3, q.z) * 2.0; }
  return vec3(0.0);
}
`;

// ── Emissary: el celular responde con burbujas y salen aviones de papel volando ──
const EMISSARY = `
const vec3 ACC = vec3(0.65, 0.55, 0.98);
const vec3 EMC = vec3(0.75, 0.65, 1.0);
float plane(vec3 q){
  vec3 a = q; a.xy *= r2(0.45);
  vec3 b = q; b.xy *= r2(-0.45);
  float wing = min(sdRBox(a - vec3(0.0, 0.0, 0.0), vec3(0.04, 0.005, 0.18), 0.004), sdRBox(b, vec3(0.04, 0.005, 0.18), 0.004));
  return max(min(sdRBox(vec3(abs(q.x) - 0.09, q.y, q.z), vec3(0.09, 0.006, 0.2 - abs(q.x) * 0.6), 0.004), wing), -1.0);
}
vec2 map(vec3 p){
  vec2 r = basePlate(p);
  vec3 q = p - vec3(0.0, 1.15, 0.0); q.xz *= r2(sin(uTime * 0.5) * 0.35 - 0.3);
  r = U(r, vec2(sdRBox(q, vec3(0.55, 1.0, 0.07), 0.14), 2.0));
  r = U(r, vec2(sdRBox(q - vec3(0.0, 0.0, 0.06), vec3(0.47, 0.88, 0.02), 0.08), 3.0));
  for (int k = 0; k < 3; k++){
    float fk = float(k);
    float ph = clamp(fract(uTime * 0.22) * 3.0 - fk * 0.7, 0.0, 1.0);
    float pop = smoothstep(0.0, 0.25, ph);
    vec3 bc = vec3(fk == 1.0 ? 0.18 : -0.12, 0.45 - fk * 0.42, 0.12 + pop * 0.45);
    r = U(r, vec2(sdRBox(q - bc, vec3(0.3 * pop + 0.001, 0.11 * pop + 0.001, 0.04), 0.05), fk == 1.0 ? 5.0 : 4.0));
  }
  for (int k = 0; k < 3; k++){
    float fk = float(k);
    float an = uTime * 0.7 + fk * 2.094;
    vec3 pp = vec3(cos(an) * 1.6, 1.05 + sin(an * 2.0) * 0.3 + fk * 0.2, sin(an) * 1.6);
    vec3 b = p - pp; b.xz *= r2(an);
    r = U(r, vec2(glowPart(plane(b * vec3(1.0, 1.0, 1.0)) ), 6.0));
  }
  return r;
}
vec3 mat(float id, vec3 p, vec3 n){
  if (id < 1.5) return vec3(0.07, 0.06, 0.11);
  if (id < 2.5) return vec3(0.12, 0.11, 0.17);
  if (id < 3.5) return vec3(0.07, 0.08, 0.12);
  if (id < 4.5) return vec3(0.92, 0.92, 0.97);
  if (id < 5.5) return vec3(0.55, 0.42, 0.95);
  return vec3(1.0);
}
vec3 emis(float id, vec3 p){
  if (id < 1.5) return ACC * smoothstep(1.9, 2.02, length(p.xz)) * step(-0.06, p.y) * 1.2;
  if (id > 2.5 && id < 3.5) return vec3(0.12, 0.25, 0.22) * 0.6;
  if (id > 4.5 && id < 5.5) return ACC * 0.35;
  if (id > 5.5) return EMC * 0.25;
  return vec3(0.0);
}
`;

// ── IvyOS: el carrito va y viene con su compra, y la caja escanea los paquetes ──
const IVYOS = `
const vec3 ACC = vec3(0.29, 0.87, 0.5);
const vec3 EMC = vec3(1.0, 0.3, 0.35);
float cart(vec3 q){
  float d = 1e9;
  vec3 A = vec3(-0.5, 0.35, -0.32), B = vec3(0.5, 0.35, -0.32), C = vec3(0.5, 0.35, 0.32), D = vec3(-0.5, 0.35, 0.32);
  vec3 E = vec3(-0.6, 0.85, -0.4), F = vec3(0.62, 0.85, -0.4), G = vec3(0.62, 0.85, 0.4), H = vec3(-0.6, 0.85, 0.4);
  float r = 0.035;
  d = min(d, sdCapsule(q, A, B, r)); d = min(d, sdCapsule(q, B, C, r)); d = min(d, sdCapsule(q, C, D, r)); d = min(d, sdCapsule(q, D, A, r));
  d = min(d, sdCapsule(q, E, F, r)); d = min(d, sdCapsule(q, F, G, r)); d = min(d, sdCapsule(q, G, H, r)); d = min(d, sdCapsule(q, H, E, r));
  d = min(d, sdCapsule(q, A, E, r)); d = min(d, sdCapsule(q, B, F, r)); d = min(d, sdCapsule(q, C, G, r)); d = min(d, sdCapsule(q, D, H, r));
  d = min(d, sdCapsule(q, vec3(-0.15, 0.85, -0.4), vec3(-0.12, 0.35, -0.32), r * 0.8));
  d = min(d, sdCapsule(q, vec3(0.2, 0.85, -0.4), vec3(0.18, 0.35, -0.32), r * 0.8));
  d = min(d, sdCapsule(q, G, G + vec3(0.25, 0.25, 0.0), r)); d = min(d, sdCapsule(q, F, F + vec3(0.25, 0.25, 0.0), r));
  d = min(d, sdCapsule(q, G + vec3(0.25, 0.25, 0.0), F + vec3(0.25, 0.25, 0.0), r * 1.4));
  d = min(d, sdCapsule(q, vec3(-0.5, 0.35, 0.0), vec3(-0.45, 0.12, 0.0), r)); d = min(d, sdCapsule(q, vec3(0.5, 0.35, 0.0), vec3(0.45, 0.12, 0.0), r));
  return d;
}
vec2 map(vec3 p){
  vec2 r = basePlate(p);
  vec3 q = p - vec3(sin(uTime * 0.6) * 0.75, 0.0, 0.55);
  r = U(r, vec2(cart(q), 2.0));
  vec3 wq = vec3(abs(q.x) - 0.45, q.y - 0.1, abs(q.z) - 0.3);
  r = U(r, vec2(sdSphere(wq, 0.09), 3.0));
  r = U(r, vec2(sdRBox(q - vec3(-0.18, 0.55, 0.0), vec3(0.2, 0.17, 0.18), 0.04), 4.0));
  r = U(r, vec2(sdRBox(q - vec3(0.22, 0.52, 0.05), vec3(0.16, 0.14, 0.15), 0.04), 5.0));
  r = U(r, vec2(sdRBox(p - vec3(0.0, 0.35, -0.95), vec3(1.25, 0.35, 0.38), 0.08), 6.0));
  r = U(r, vec2(sdRBox(p - vec3(0.85, 0.98, -0.95), vec3(0.3, 0.22, 0.04), 0.05), 7.0));
  float bx = fract(uTime * 0.25) * 2.4 - 1.2;
  r = U(r, vec2(sdRBox(p - vec3(bx, 0.85, -0.95), vec3(0.15, 0.13, 0.15), 0.03), 4.0));
  r = U(r, vec2(glowPart(sdRBox(p - vec3(0.25, 0.71, -0.95), vec3(0.02, 0.005, 0.32), 0.003)), 8.0));
  return r;
}
vec3 mat(float id, vec3 p, vec3 n){
  if (id < 1.5) return vec3(0.05, 0.08, 0.06);
  if (id < 2.5) return vec3(0.3, 0.88, 0.5);
  if (id < 3.5) return vec3(0.08);
  if (id < 4.5) return vec3(0.85, 0.55, 0.2);
  if (id < 5.5) return vec3(0.2, 0.7, 0.85);
  if (id < 6.5) return vec3(0.1, 0.16, 0.13);
  if (id < 7.5) return vec3(0.04, 0.08, 0.06);
  return vec3(1.0, 0.2, 0.25);
}
vec3 emis(float id, vec3 p){
  if (id < 1.5) return ACC * smoothstep(1.9, 2.02, length(p.xz)) * step(-0.06, p.y) * 1.2;
  if (id > 6.5 && id < 7.5) return ACC * (0.45 + 0.25 * step(0.5, fract(p.x * 18.0)));
  if (id > 7.5) return EMC;
  return vec3(0.0);
}
`;

const SHADERS = { Orbix: ORBIX, Revvo: REVVO, SyncDealer: SYNC, Emissary: EMISSARY, IvyOS: IVYOS };

/*
  Capa HTML sobre la escena: los logos de los canales y las etiquetas con el fuerte de cada software.
  Se proyectan con la misma cámara del shader (MAIN), así siguen a las piezas 3D.
  Las etiquetas con varios textos los van rotando.
*/
const orbixPod = (k, t) => { const a = k * 2.094 + t * 0.3; return [Math.cos(a) * 1.5, 0.55 + Math.sin(t * 1.6 + k * 2) * 0.07, Math.sin(a) * 1.5]; };
const OVERLAY = {
  Orbix: {
    icons: [FaWhatsapp, FaInstagram, FaFacebookMessenger].map((Icon, k) => ({ Icon, at: (t) => orbixPod(k, t), half: 0.3, front: 0.09 })),
    occluder: { c: [0, 1.42, 0], r: 0.62 },
    labels: [
      { at: [0, 2.42, 0], texts: { es: ["Respondido por el agente IA", "Cita agendada", "Link de pago enviado"], en: ["Answered by the AI agent", "Appointment booked", "Payment link sent"] } },
      { at: [1.55, 2.05, -0.55], texts: { es: ["Tu equipo toma el chat"], en: ["Your team takes the chat"] } },
    ],
  },
  Revvo: {
    labels: [
      { at: [0, 1.65, 0], texts: { es: ["Disponible", "Reservado", "Vendido"], en: ["Available", "Reserved", "Sold"] }, dots: ["#22C55E", "#F59E0B", "#EF4444"] },
      { at: [1.45, 1.05, 0.55], texts: { es: ["Nuevo interesado"], en: ["New lead"] } },
    ],
  },
  SyncDealer: {
    labels: [
      { at: [0.15, 2.3, -1.45], texts: { es: ["Comisión calculada"], en: ["Commission calculated"] } },
      { at: [0.95, 1.2, 1.15], texts: { es: ["Recibo PDF"], en: ["PDF receipt"] } },
    ],
  },
  Emissary: {
    labels: [
      { at: [0.95, 2.25, 0], texts: { es: ["Menú automático", "Muestra tu catálogo", "Contacto anotado"], en: ["Automatic menu", "Shows your catalog", "Contact saved"] } },
      { at: [-1.25, 0.65, 0.6], texts: { es: ["Tomas el control"], en: ["You take over"] } },
    ],
  },
  IvyOS: {
    labels: [
      { at: [0.85, 1.6, -0.95], texts: { es: ["Venta registrada"], en: ["Sale recorded"] } },
      { at: [-0.9, 1.35, 0.6], texts: { es: ["Stock al día"], en: ["Stock up to date"] } },
    ],
  },
};
const LABEL_SECS = 2.6;

// misma cámara que MAIN; devuelve px dentro del canvas (CSS) y la profundidad
function camera(t, tilt) {
  const a = 0.62 + tilt.x * 0.5 + Math.sin(t * 0.25) * 0.12;
  const ro = [Math.sin(a) * 4.75, 2.65 - tilt.y * 0.9, Math.cos(a) * 4.75];
  const cw = norm([-ro[0], 0.7 - ro[1], -ro[2]]);
  const cu = norm([-cw[2], 0, cw[0]]);
  const cv = [cu[1] * cw[2] - cu[2] * cw[1], cu[2] * cw[0] - cu[0] * cw[2], cu[0] * cw[1] - cu[1] * cw[0]];
  return { a, ro, cw, cu, cv };
}
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function project(cam, P, W, H) {
  const d = [P[0] - cam.ro[0], P[1] - cam.ro[1], P[2] - cam.ro[2]];
  const z = dot(d, cam.cw);
  return { x: (dot(d, cam.cu) / z * 2.05 * H + W) / 2, y: (H - dot(d, cam.cv) / z * 2.05 * H) / 2, z };
}
// ¿la esfera que tapa (el logo) queda entre la cámara y el punto?
function hidden(cam, P, occ) {
  if (!occ) return false;
  const d = [P[0] - cam.ro[0], P[1] - cam.ro[1], P[2] - cam.ro[2]], L = Math.hypot(d[0], d[1], d[2]);
  const rd = [d[0] / L, d[1] / L, d[2] / L], oc = [occ.c[0] - cam.ro[0], occ.c[1] - cam.ro[1], occ.c[2] - cam.ro[2]];
  const tc = dot(oc, rd);
  return tc > 0 && tc < L && dot(oc, oc) - tc * tc < occ.r * occ.r;
}

function build(gl, frag) {
  const mk = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(p, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return p;
}

export default function ProductSceneGL({ name, lang = "es", className = "" }) {
  const ref = useRef(null);
  const iconRefs = useRef([]);
  const labelRefs = useRef([]);
  const ov = OVERLAY[name] || {};
  const [failed, setFailed] = useState(!SHADERS[name]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !SHADERS[name]) return;
    // el fallo de WebGL llega del navegador: se pasa a la escena en CSS en la siguiente vuelta
    const fail = () => queueMicrotask(() => setFailed(true));
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { fail(); return; }
    let prog;
    try { prog = build(gl, PRELUDE + SHADERS[name] + MAIN); } catch (e) { console.warn(`ProductSceneGL ${name}:`, e); fail(); return; }
    const uRes = gl.getUniformLocation(prog, "uRes"), uTime = gl.getUniformLocation(prog, "uTime"), uTilt = gl.getUniformLocation(prog, "uTilt");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 0.85 : 1);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (w && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const target = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)) * 0.5;
      target.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)) * 0.5;
    };
    const onLeave = () => { target.x = 0; target.y = 0; };
    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);

    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: "100px" });
    io.observe(canvas);

    const offset = Object.keys(SHADERS).indexOf(name) * 1.7;
    const over = OVERLAY[name] || {};
    const shown = [];
    const place = (t) => {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W) return;
      const cam = camera(t, tilt);
      const fwd = [Math.sin(cam.a), 0, Math.cos(cam.a)];
      (over.icons || []).forEach((ic, i) => {
        const el = iconRefs.current[i]; if (!el) return;
        const c = ic.at(t), P = [c[0] + fwd[0] * ic.front, c[1], c[2] + fwd[2] * ic.front];
        const pr = project(cam, P, W, H);
        // el logo ocupa ~62 % del ancho proyectado del bloque
        const size = (ic.half / pr.z) * 2.05 * H * 0.62;
        el.style.transform = `translate3d(${pr.x.toFixed(1)}px, ${pr.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.fontSize = `${size.toFixed(1)}px`;
        el.style.opacity = hidden(cam, P, over.occluder) ? "0" : "1";
      });
      (over.labels || []).forEach((lb, i) => {
        const el = labelRefs.current[i]; if (!el) return;
        const pr = project(cam, lb.at, W, H);
        el.style.transform = `translate3d(${pr.x.toFixed(1)}px, ${pr.y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        const texts = lb.texts[lang] || lb.texts.es;
        const k = texts.length > 1 ? Math.floor((t + i) / LABEL_SECS) % texts.length : 0;
        if (shown[i] !== k) {
          shown[i] = k;
          el.querySelector(".psg-chip-t").textContent = texts[k];
          if (lb.dots) el.style.setProperty("--dot", lb.dots[k]);
          el.classList.remove("psg-pop"); void el.offsetWidth; el.classList.add("psg-pop");
        }
      });
    };
    const draw = (now) => {
      tilt.x += (target.x - tilt.x) * 0.06; tilt.y += (target.y - tilt.y) * 0.06;
      const t = reduce ? 4 + offset : now / 1000 + offset;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      place(t);
      gl.uniform2f(uTilt, tilt.x, tilt.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let raf;
    const loop = (now) => { if (visible && !document.hidden) draw(now); raf = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(() => { resize(); if (reduce) draw(performance.now()); });
    ro.observe(canvas);
    if (reduce) draw(performance.now()); else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [name, lang]);

  if (failed) return <ProductScene name={name} lang={lang} className={className} />;
  return (
    <div className={`psg ${className}`} aria-hidden="true">
      <canvas ref={ref} className="psg-canvas" />
      {(ov.icons || []).map(({ Icon }, i) => (
        <div key={`i${i}`} ref={(el) => { iconRefs.current[i] = el; }} className="psg-ico"><Icon /></div>
      ))}
      {(ov.labels || []).map((lb, i) => (
        <div key={`l${i}`} ref={(el) => { labelRefs.current[i] = el; }} className={`psg-chip${i ? " psg-chip-extra" : ""}`} style={{ "--dot": lb.dots?.[0] }}>
          <span className="psg-chip-d" /><span className="psg-chip-t">{(lb.texts[lang] || lb.texts.es)[0]}</span>
        </div>
      ))}
    </div>
  );
}
