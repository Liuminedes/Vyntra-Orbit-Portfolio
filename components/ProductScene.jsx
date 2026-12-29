"use client";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { FaBarcode, FaCarSide, FaFacebookMessenger, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { FiCalendar, FiCheck, FiFileText, FiLink, FiPackage, FiPercent, FiShoppingBag, FiUser, FiZap } from "react-icons/fi";

/*
  Mini escena isométrica por producto, hecha solo con CSS 3D (estilos en globals.css, sección "Escenas 3D").
  La base queda acostada y cada pieza flota a su altura (z, en em); la sombra se queda pegada a la base.
  Los textos son ilustrativos, sin cifras: es un dibujo del producto, no una captura.
*/

const RX = 50;
const RZ = -34;

function Piece({ x, y, w, z, delay = 0, pop, still, children }) {
  return (
    <div className="ps-piece" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `translateZ(${z}em)` }}>
      <div className="ps-shadow" style={{ transform: `translateZ(${-z + 0.05}em)` }} />
      <div className={still ? "ps-hold" : "ps-float"} style={{ animationDelay: `${-delay * 1.3}s` }}>
        <div className={pop ? "ps-pop" : "ps-hold"} style={pop ? { animationDelay: `${delay}s` } : undefined}>
          {children}
        </div>
      </div>
    </div>
  );
}

const Card = ({ className = "", children }) => <div className={`ps-card ${className}`}>{children}</div>;
const Dot = ({ children, bg }) => <span className="ps-dot" style={{ background: bg }}>{children}</span>;
const Bar = ({ w, o = 0.25 }) => <span className="ps-bar" style={{ width: `${w}%`, opacity: o }} />;

const T = (lang, es, en) => (lang === "en" ? en : es);

function Orbix({ lang }) {
  return (
    <>
      <Piece x={23} y={23} w={54} z={0.4} still>
        <div className="ps-ring ps-spin"><span className="ps-sat" /></div>
      </Piece>
      <Piece x={36} y={36} w={28} z={1.6}>
        <Card className="ps-logo">
          <Image src="/assets/orbix-icon.svg" alt="" width={120} height={120} />
        </Card>
      </Piece>
      <Piece x={2} y={4} w={50} z={4} pop delay={0}>
        <Card>
          <div className="ps-row"><Dot bg="#25D366"><FaWhatsapp /></Dot><b>{T(lang, "Cliente", "Customer")}</b></div>
          <p>{T(lang, "¿Tienen cita para mañana?", "Any slots tomorrow?")}</p>
        </Card>
      </Piece>
      <Piece x={44} y={22} w={54} z={6} pop delay={1.3}>
        <Card className="ps-accent">
          <div className="ps-row"><Dot bg="var(--c)"><FiZap /></Dot><b>{T(lang, "Agente IA", "AI agent")}</b></div>
          <p>{T(lang, "Sí, tengo 10:00 a. m. o 3:00 p. m.", "Yes: 10 am or 3 pm.")}</p>
        </Card>
      </Piece>
      <Piece x={52} y={66} w={44} z={3} pop delay={2.6}>
        <Card>
          <div className="ps-row"><Dot bg="#22d3ee"><FiCalendar /></Dot><b>{T(lang, "Cita agendada", "Booked")}</b><FiCheck className="ps-ok" /></div>
        </Card>
      </Piece>
      <Piece x={4} y={70} w={40} z={2}>
        <Card className="ps-row ps-center">
          <Dot bg="#25D366"><FaWhatsapp /></Dot>
          <Dot bg="linear-gradient(45deg,#f58529,#dd2a7b,#8134af)"><FaInstagram /></Dot>
          <Dot bg="#0084FF"><FaFacebookMessenger /></Dot>
        </Card>
      </Piece>
    </>
  );
}

function Revvo({ lang }) {
  return (
    <>
      <Piece x={14} y={16} w={72} z={0.3} still>
        <div className="ps-ring ps-spin ps-slow" />
      </Piece>
      <Piece x={24} y={26} w={52} z={2.6}>
        <Card>
          <div className="ps-window"><FaCarSide /></div>
          <div className="ps-row ps-between">
            <b>{T(lang, "Camioneta · Automática", "SUV · Automatic")}</b>
          </div>
          <div className="ps-row"><span className="ps-chip ps-green">{T(lang, "Disponible", "Available")}</span><Bar w={40} /></div>
        </Card>
      </Piece>
      <Piece x={46} y={0} w={52} z={6} pop delay={0.4}>
        <Card className="ps-accent">
          <div className="ps-row"><Dot bg="#25D366"><FaWhatsapp /></Dot><b>{T(lang, "Nuevo interesado", "New lead")}</b></div>
          <p>{T(lang, "Quiere ver la camioneta", "Wants to see the SUV")}</p>
        </Card>
      </Piece>
      <Piece x={2} y={68} w={42} z={1.6}>
        <Card className="ps-grid3">
          {[0, 1, 2].map((i) => <span key={i} className="ps-thumb"><FaCarSide /></span>)}
        </Card>
      </Piece>
      <Piece x={56} y={74} w={40} z={3.2} pop delay={2.4}>
        <Card><div className="ps-row"><Dot bg="var(--c)"><FiLink /></Dot><b>{T(lang, "Catálogo en línea", "Online catalog")}</b></div></Card>
      </Piece>
    </>
  );
}

function SyncDealer({ lang }) {
  return (
    <>
      <Piece x={4} y={6} w={58} z={1.4}>
        <Card>
          <b className="ps-title">{T(lang, "Ventas del mes", "Monthly sales")}</b>
          {[62, 48, 70].map((w, i) => (
            <div key={i} className="ps-row"><Dot bg="rgba(255,255,255,0.14)"><FiUser /></Dot><Bar w={w} o={0.3} /><FiCheck className="ps-ok" /></div>
          ))}
        </Card>
      </Piece>
      <Piece x={46} y={32} w={50} z={5} pop delay={0.6}>
        <Card className="ps-accent">
          <div className="ps-row"><Dot bg="var(--c)"><FiPercent /></Dot><b>{T(lang, "Comisión calculada", "Commission done")}</b></div>
          <span className="ps-meter"><span /></span>
        </Card>
      </Piece>
      {[2.2, 2.9, 3.6].map((z, i) => (
        <Piece key={z} x={10 + i * 1.5} y={60 - i * 1.5} w={36} z={z} delay={0.2}>
          <Card className="ps-sheet">
            {i === 2 ? (
              <div className="ps-row"><Dot bg="#ef4444"><FiFileText /></Dot><b>{T(lang, "Recibo PDF", "PDF payslip")}</b></div>
            ) : <Bar w={70} />}
          </Card>
        </Piece>
      ))}
      <Piece x={62} y={70} w={30} z={2}>
        <Card className="ps-bars">{[40, 70, 55, 90].map((h, i) => <span key={i} style={{ height: `${h}%`, animationDelay: `${i * 0.25}s` }} />)}</Card>
      </Piece>
    </>
  );
}

function Emissary({ lang }) {
  const menu = T(lang, ["1 · Ver catálogo", "2 · Hacer pedido", "3 · Horarios"], ["1 · See catalog", "2 · Place an order", "3 · Opening hours"]);
  return (
    <>
      <Piece x={22} y={6} w={44} z={1.6}>
        <Card className="ps-phone">
          <span className="ps-notch" />
          <span className="ps-bubble">{T(lang, "¡Hola! Escribe un número:", "Hi! Reply with a number:")}</span>
          {menu.map((m, i) => <span key={m} className="ps-bubble ps-opt ps-pop" style={{ animationDelay: `${0.5 + i * 0.5}s` }}>{m}</span>)}
        </Card>
      </Piece>
      <Piece x={0} y={60} w={34} z={5} pop delay={2.2}>
        <Card><div className="ps-row"><Dot bg="#25D366"><FaWhatsapp /></Dot><b>2</b></div></Card>
      </Piece>
      <Piece x={62} y={18} w={36} z={4.2}>
        <Card>
          <div className="ps-window ps-small"><FiShoppingBag /></div>
          <b>{T(lang, "Catálogo con fotos", "Photo catalog")}</b>
        </Card>
      </Piece>
      <Piece x={54} y={66} w={44} z={3.4} pop delay={3}>
        <Card className="ps-accent"><div className="ps-row"><Dot bg="var(--c)"><FiUser /></Dot><b>{T(lang, "Contacto anotado", "Contact saved")}</b></div></Card>
      </Piece>
    </>
  );
}

function IvyOS({ lang }) {
  return (
    <>
      <Piece x={12} y={22} w={52} z={1.8}>
        <Card>
          <div className="ps-window ps-scan"><FaBarcode /><span className="ps-laser" /></div>
          <b>{T(lang, "Caja y punto de venta", "Register & POS")}</b>
        </Card>
      </Piece>
      {[1.2, 2.7, 4.2].map((z, i) => (
        <Piece key={z} x={66} y={14} w={24} z={z} still>
          <Card className="ps-box"><FiPackage /></Card>
        </Piece>
      ))}
      <Piece x={6} y={68} w={42} z={3.4} pop delay={0.8}>
        <Card className="ps-accent"><div className="ps-row"><Dot bg="var(--c)"><FiCheck /></Dot><b>{T(lang, "Venta registrada", "Sale recorded")}</b></div></Card>
      </Piece>
      <Piece x={56} y={66} w={40} z={2.4} pop delay={2.2}>
        <Card><div className="ps-row"><Dot bg="rgba(255,255,255,0.14)"><FiPackage /></Dot><b>{T(lang, "Stock al día", "Stock up to date")}</b></div></Card>
      </Piece>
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
  const rx = useSpring(useMotionValue(RX), { stiffness: 120, damping: 18 });
  const rz = useSpring(useMotionValue(RZ), { stiffness: 120, damping: 18 });
  const transform = useMotionTemplate`translate(-50%, -50%) rotateX(${rx}deg) rotateZ(${rz}deg)`;
  const scene = SCENES[name];
  if (!scene) return null;
  const { color, El } = scene;

  const move = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    rz.set(RZ + ((e.clientX - r.left) / r.width - 0.5) * 16);
    rx.set(RX - ((e.clientY - r.top) / r.height - 0.5) * 12);
  };
  const leave = () => { rx.set(RX); rz.set(RZ); };

  return (
    <div className={`ps-wrap ${className}`} style={{ "--c": color }} onPointerMove={move} onPointerLeave={leave} aria-hidden="true">
      <div className="ps-sway">
        <motion.div className="ps-stage" style={{ transform }}>
          <div className="ps-glow" />
          {[5, 4, 3, 2, 1].map((n) => <div key={n} className="ps-plate ps-edge" style={{ transform: `translateZ(${-n * 0.22}em)` }} />)}
          <div className="ps-plate ps-top" />
          <El lang={lang} />
        </motion.div>
      </div>
    </div>
  );
}
