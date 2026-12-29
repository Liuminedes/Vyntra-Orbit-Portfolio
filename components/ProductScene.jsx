"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useReducedMotion, useSpring } from "framer-motion";
import { FaBarcode, FaFacebookMessenger, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { FiCalendar, FiCheck, FiDollarSign, FiFileText, FiLink, FiList, FiMessageSquare, FiPackage, FiPercent, FiSend, FiShoppingCart, FiUser, FiZap } from "react-icons/fi";

/*
  Mini escena isométrica por producto, solo con CSS 3D (estilos en globals.css, "Escenas 3D").
  El escenario mide 18em × 18em; x, y, w, d, h, z van en em. Las piezas "Bill" miran siempre a la cámara
  (para que los textos se lean derechos) y los "Box" son bloques con volumen.
  Los textos son ilustrativos y sin cifras: es un dibujo del producto, no una captura.
*/

const RX = 52;
const RZ = -36;
const FACE = `rotateZ(${-RZ}deg) rotateX(${-RX}deg)`;
const T = (lang, es, en) => (lang === "en" ? en : es);

/* Bloque con tapa y cuatro caras. c = color base. */
function Box({ x, y, w, d, h, z = 0, c, className = "", top, style }) {
  return (
    <div className={`ps-box3 ${className}`} style={{ left: `${x}em`, top: `${y}em`, width: `${w}em`, height: `${d}em`, transform: `translateZ(${z}em)`, "--bc": c, ...style }}>
      <div className="ps-f ps-n" style={{ height: `${h}em` }} />
      <div className="ps-f ps-w" style={{ width: `${h}em` }} />
      <div className="ps-f ps-s" style={{ top: `${d - h}em`, height: `${h}em` }} />
      <div className="ps-f ps-e" style={{ left: `${w - h}em`, width: `${h}em` }} />
      <div className="ps-f ps-t" style={{ transform: `translateZ(${h}em)` }}>{top}</div>
    </div>
  );
}

/* Pieza que mira a la cámara, parada sobre el punto (x, y) a la altura z. */
function Bill({ x, y, z = 0, pop, delay = 0, float, className = "", children }) {
  return (
    <div className="ps-bill" style={{ transform: `translate3d(${x}em, ${y}em, ${z}em) ${FACE}` }}>
      <div className={`ps-bill-in ${float ? "ps-float" : ""}`} style={float ? { animationDelay: `${-delay}s` } : undefined}>
        <div className={`${pop ? "ps-pop" : ""} ${className}`} style={pop ? { animationDelay: `${delay}s` } : undefined}>{children}</div>
      </div>
    </div>
  );
}

/* Sombra suave en el piso */
const Shadow = ({ x, y, r, o = 0.55 }) => (
  <div className="ps-floorshadow" style={{ left: `${x - r}em`, top: `${y - r}em`, width: `${r * 2}em`, height: `${r * 2}em`, opacity: o }} />
);

/* Línea en el piso de (x1,y1) a (x2,y2) con un paquete de luz viajando hacia el segundo punto */
function Wire({ x1, y1, x2, y2, delay = 0 }) {
  // redondeado para que el HTML del servidor y el del navegador coincidan
  const len = +Math.hypot(x2 - x1, y2 - y1).toFixed(3);
  const ang = +((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI).toFixed(2);
  return (
    <div className="ps-wire" style={{ left: `${x1}em`, top: `${y1}em`, width: `${len}em`, transform: `translateZ(0.06em) rotate(${ang}deg)` }}>
      <span className="ps-pkt" style={{ animationDelay: `${delay}s` }}><i /></span>
    </div>
  );
}

/* Base: varias capas apiladas dan el grosor */
function Base({ round, className = "" }) {
  return (
    <>
      <div className="ps-glow" />
      {[5, 4, 3, 2, 1].map((n) => <div key={n} className={`ps-plate ps-edge ${round ? "ps-round" : ""}`} style={{ transform: `translateZ(${-n * 0.2}em)` }} />)}
      <div className={`ps-plate ps-top ${round ? "ps-round" : ""} ${className}`} />
    </>
  );
}

const Card = ({ className = "", children }) => <div className={`ps-card ${className}`}>{children}</div>;
const Dot = ({ children, bg }) => <span className="ps-dot" style={{ background: bg }}>{children}</span>;

/* ── Orbix: el núcleo del agente recibe de cada canal y responde ── */
function Orbix({ lang }) {
  const towers = [
    { x: 3.2, y: 6.2, c: "#25D366", I: FaWhatsapp },
    { x: 11.6, y: 2.6, c: "#d6249f", I: FaInstagram },
    { x: 13.8, y: 11.4, c: "#0084FF", I: FaFacebookMessenger },
  ];
  return (
    <>
      <Base round />
      <div className="ps-pad" />
      <div className="ps-ring2 ps-spin" />
      {towers.map((t, i) => <Wire key={i} x1={t.x} y1={t.y} x2={9} y2={9} delay={i * 0.8} />)}
      {towers.map(({ x, y, c, I }, i) => (
        <Box key={i} x={x - 1.2} y={y - 1.2} w={2.4} d={2.4} h={1.3} c={c} top={<span className="ps-icon"><I /></span>} />
      ))}
      <Shadow x={9} y={9} r={2.6} />
      <Bill x={9} y={9} z={2.6} float>
        <div className="ps-core">
          <span className="ps-core-ring" />
          <Image src="/assets/orbix-icon.svg" alt="" width={80} height={80} />
        </div>
      </Bill>
      <Bill x={3.2} y={6.2} z={3.4} pop delay={0}>
        <Card><div className="ps-row"><Dot bg="#25D366"><FaWhatsapp /></Dot><b>{T(lang, "¿Tienen cita mañana?", "Any slot tomorrow?")}</b></div></Card>
      </Bill>
      <Bill x={12.2} y={7.4} z={6.6} pop delay={1.5}>
        <Card className="ps-accent"><div className="ps-row"><Dot bg="var(--c)"><FiZap /></Dot><b>{T(lang, "Agente IA", "AI agent")}</b></div><p>{T(lang, "Sí, a las 10:00 o 3:00 p. m.", "Yes, 10 am or 3 pm.")}</p></Card>
      </Bill>
      <Bill x={11} y={15.2} z={1.4} pop delay={3}>
        <Card><div className="ps-row"><Dot bg="#22d3ee"><FiCalendar /></Dot><b>{T(lang, "Cita agendada", "Booked")}</b><FiCheck className="ps-ok" /></div></Card>
      </Bill>
    </>
  );
}

/* ── Revvo: el carro girando en la vitrina, bajo el reflector ── */
function Revvo({ lang }) {
  const wheels = [[-3, -2.25], [1.5, -2.25], [-3, 1.55], [1.5, 1.55]];
  return (
    <>
      <Base className="ps-floor" />
      {[0, 1, 2, 3].map((i) => <div key={i} className="ps-disc ps-disc-edge" style={{ transform: `translateZ(${i * 0.16}em)` }} />)}
      <div className="ps-disc ps-disc-top" style={{ transform: "translateZ(0.64em)" }}><div className="ps-disc-lines ps-spin ps-slow" /></div>
      <div className="ps-car" style={{ transform: "translateZ(0.66em)" }}>
        <div className="ps-car-spin">
          <Shadow x={0} y={0} r={4.6} o={0.7} />
          {wheels.map(([x, y], i) => <Box key={i} x={x} y={y} w={1.7} d={0.7} h={1.25} c="#0d0c12" className="ps-wheel" />)}
          <Box x={-4.2} y={-1.8} w={8.4} d={3.6} h={1.05} z={0.5} c="var(--c)" />
          <Box x={-2.9} y={-1.55} w={3.7} d={3.1} h={1.1} z={1.55} c="#1d2333" className="ps-glass" />
          <Box x={4.05} y={-1.5} w={0.2} d={0.9} h={0.35} z={1.05} c="#fde68a" className="ps-lamp" />
          <Box x={4.05} y={0.6} w={0.2} d={0.9} h={0.35} z={1.05} c="#fde68a" className="ps-lamp" />
          <Box x={-4.3} y={-1.5} w={0.2} d={0.9} h={0.3} z={1.1} c="#ef4444" className="ps-lamp" />
          <Box x={-4.3} y={0.6} w={0.2} d={0.9} h={0.3} z={1.1} c="#ef4444" className="ps-lamp" />
        </div>
      </div>
      <Bill x={9} y={9} z={0}><div className="ps-cone" /></Bill>
      <Bill x={14.6} y={3.2} z={3.2}>
        <div className="ps-flip">
          <span className="ps-flip-f ps-chip ps-green">{T(lang, "Disponible", "Available")}</span>
          <span className="ps-flip-b ps-chip ps-orange">{T(lang, "Reservado", "Reserved")}</span>
        </div>
      </Bill>
      <Bill x={2.6} y={17} z={0.6} pop delay={0.6}>
        <Card className="ps-accent"><div className="ps-row"><Dot bg="#25D366"><FaWhatsapp /></Dot><b>{T(lang, "Nuevo interesado", "New lead")}</b></div><p>{T(lang, "Quiere ver este carro", "Wants to see this car")}</p></Card>
      </Bill>
      <Bill x={15.4} y={13.6} z={1.2} pop delay={2.6}>
        <Card><div className="ps-row"><Dot bg="var(--c)"><FiLink /></Dot><b>{T(lang, "Catálogo en línea", "Online catalog")}</b></div></Card>
      </Bill>
    </>
  );
}

/* ── SyncDealer: monedas que crecen por asesor y la impresora que saca el recibo ── */
function SyncDealer({ lang }) {
  const stacks = [[3.2, 13.2, 4], [6.4, 13.6, 6], [9.6, 14, 8], [12.8, 14.4, 11]];
  return (
    <>
      <Base />
      {stacks.map(([x, y, n], s) => (
        <div key={s}>
          <Shadow x={x} y={y} r={1.7} />
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className="ps-coin" style={{ left: `${x - 1.2}em`, top: `${y - 1.2}em`, transform: `translateZ(${i * 0.3}em)`, animationDelay: `${s * 0.35 + i * 0.12}s` }}>
              {i === n - 1 && <FiDollarSign />}
            </div>
          ))}
        </div>
      ))}
      <Shadow x={9} y={4.4} r={3.6} />
      <Box x={5.6} y={2.6} w={6.8} d={3.8} h={2.3} c="#273042" top={<span className="ps-slot" />} />
      <Box x={6.2} y={5.95} w={1.6} d={0.4} h={0.5} z={0.8} c="var(--c)" className="ps-lamp" />
      <Bill x={9} y={3.6} z={2.3}>
        <div className="ps-paper">
          <span className="ps-row"><Dot bg="#ef4444"><FiFileText /></Dot><b>{T(lang, "Recibo PDF", "PDF payslip")}</b></span>
          <i /><i /><i style={{ width: "55%" }} />
        </div>
      </Bill>
      <Bill x={15.6} y={7.4} z={2.2} pop delay={1.2}>
        <Card className="ps-accent"><div className="ps-row"><Dot bg="var(--c)"><FiPercent /></Dot><b>{T(lang, "Comisión calculada", "Commission done")}</b></div><span className="ps-meter"><span /></span></Card>
      </Bill>
      <Bill x={2.8} y={4.6} z={3.2} float delay={1}>
        <div className="ps-bigcoin"><FiDollarSign /></div>
      </Bill>
    </>
  );
}

/* ── Emissary: el celular responde con el menú y salen las difusiones volando ── */
function Emissary({ lang }) {
  const nodes = [[2.6, 3.4, FiMessageSquare], [8.4, 2.2, FiList], [14.2, 4.2, FiUser]];
  const menu = T(lang, ["1 · Ver catálogo", "2 · Hacer pedido", "3 · Horarios"], ["1 · See catalog", "2 · Place an order", "3 · Opening hours"]);
  return (
    <>
      <Base round />
      <Wire x1={2.6} y1={3.4} x2={8.4} y2={2.2} />
      <Wire x1={8.4} y1={2.2} x2={14.2} y2={4.2} delay={1} />
      {nodes.map(([x, y, I], i) => (
        <Box key={i} x={x - 1.1} y={y - 1.1} w={2.2} d={2.2} h={0.7} c="var(--c)" top={<span className="ps-icon"><I /></span>} />
      ))}
      <Shadow x={9.4} y={11} r={3.4} />
      <Bill x={9.4} y={11} z={0.2}>
        <div className="ps-phone">
          <span className="ps-notch" />
          <span className="ps-bubble">{T(lang, "¡Hola! Escribe un número:", "Hi! Reply with a number:")}</span>
          {menu.map((m, i) => <span key={m} className="ps-bubble ps-opt ps-pop" style={{ animationDelay: `${0.4 + i * 0.45}s` }}>{m}</span>)}
          <span className="ps-bubble ps-me ps-pop" style={{ animationDelay: "2s" }}>2</span>
          <span className="ps-saved ps-pop" style={{ animationDelay: "2.8s" }}><FiCheck /> {T(lang, "Contacto anotado", "Contact saved")}</span>
        </div>
      </Bill>
      {[0, 1, 2].map((i) => (
        <Bill key={i} x={12} y={9} z={5}>
          <span className="ps-plane" style={{ animationDelay: `${i * 1.6}s` }}><FiSend /></span>
        </Bill>
      ))}
    </>
  );
}

/* ── IvyOS: el carrito llega a la caja, las cajas avanzan por la banda ── */
function IvyOS({ lang }) {
  return (
    <>
      <Base className="ps-tiles" />
      <Shadow x={3.2} y={5} r={3} />
      <Box x={1.2} y={1.4} w={3.6} d={7} h={4.6} c="#1f3a2c" />
      {[[1.5, 1.8], [1.5, 4.6]].map(([x, y], i) => (
        <Box key={i} x={x} y={y} w={2.4} d={2.2} h={1.4} z={4.6} c="#a16207" top={<span className="ps-tape" />} />
      ))}
      <div className="ps-belt" />
      {[0, 1].map((i) => (
        <div key={i} className="ps-ride" style={{ animationDelay: `${i * 2}s` }}>
          <Box x={0} y={0} w={1.6} d={1.6} h={1.1} z={0.3} c="#b45309" top={<span className="ps-tape" />} />
        </div>
      ))}
      <Shadow x={10.6} y={8.6} r={3.4} />
      <Box x={7.4} y={6.6} w={6.4} d={3.2} h={2.4} c="#14532d" />
      <div className="ps-drawer">
        <Box x={9} y={9.4} w={3} d={0.9} h={0.7} z={0.9} c="var(--c)" />
      </div>
      <Bill x={11.6} y={7.6} z={2.4}>
        <div className="ps-screen"><FaBarcode /><span className="ps-laser" /></div>
      </Bill>
      <Bill x={5} y={14.4} z={0} className="ps-cart">
        <FiShoppingCart />
      </Bill>
      <Bill x={15.4} y={13.2} z={1.6} pop delay={1}>
        <Card className="ps-accent"><div className="ps-row"><Dot bg="var(--c)"><FiCheck /></Dot><b>{T(lang, "Venta registrada", "Sale recorded")}</b></div></Card>
      </Bill>
      <Bill x={15.2} y={3.6} z={2.6} pop delay={2.6}>
        <Card><div className="ps-row"><Dot bg="rgba(255,255,255,0.14)"><FiPackage /></Dot><b>{T(lang, "Stock al día", "Stock up to date")}</b></div></Card>
      </Bill>
    </>
  );
}

const SCENES = {
  Orbix: { color: "#8B5CF6", El: Orbix },
  Revvo: { color: "#FB923C", El: Revvo },
  SyncDealer: { color: "#34D399", El: SyncDealer },
  Emissary: { color: "#A78BFA", El: Emissary },
  IvyOS: { color: "#4ADE80", El: IvyOS },
};

export const hasScene = (name) => Boolean(SCENES[name]);

export default function ProductScene({ name, lang = "es", className = "" }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(false);
  const rx = useSpring(RX, { stiffness: 120, damping: 18 });
  const rz = useSpring(RZ, { stiffness: 120, damping: 18 });
  const transform = useMotionTemplate`translate(-50%, -50%) rotateX(${rx}deg) rotateZ(${rz}deg)`;

  // Las animaciones solo corren mientras la escena se ve, para que el scroll no se trabe.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scene = SCENES[name];
  if (!scene) return null;
  const { color, El } = scene;

  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    rz.set(RZ + ((e.clientX - r.left) / r.width - 0.5) * 10);
    rx.set(RX - ((e.clientY - r.top) / r.height - 0.5) * 8);
  };
  const leave = () => { rx.set(RX); rz.set(RZ); };

  return (
    <div ref={ref} className={`ps-wrap ${onScreen ? "" : "ps-off"} ${className}`} style={{ "--c": color }} onPointerMove={move} onPointerLeave={leave} aria-hidden="true">
      <motion.div className="ps-stage" style={{ transform }}>
        <El lang={lang} />
      </motion.div>
    </div>
  );
}
