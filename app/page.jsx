"use client";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FiArrowRight, FiPhone, FiRefreshCw } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { GiMapleLeaf } from "react-icons/gi";
import { useLang } from "@/lib/LangContext";
import BentoGrid from "@/components/BentoGrid";
import SplitSection from "@/components/SplitSection";
import ShotFrame from "@/components/ShotFrame";
import Reveal from "@/components/Reveal";
import { StarsBackground } from "@/components/animate-ui/components/backgrounds/stars";
import {
  FlipButton,
  FlipButtonFront,
  FlipButtonBack,
} from "@/components/animate-ui/components/buttons/flip";

const industries = {
  es: ["Clínicas", "Consultorios odontológicos", "Medicina estética", "Concesionarios", "Compraventas de carros", "Tiendas", "E-commerce", "Restaurantes", "Negocios de servicios"],
  en: ["Clinics", "Dental practices", "Aesthetic medicine", "Car dealerships", "Used-car lots", "Retail stores", "E-commerce", "Restaurants", "Service businesses"],
};
const ORBIX_URL = "https://orbix.vyntraorbit.com";

/* ── Logo card ── */
const LogoCard = () => (
  <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center" }}>
    <div style={{ position: "absolute", inset: "-32px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 68%)", pointerEvents: "none", animation: "floatDot 6s ease-in-out infinite" }} />
    <svg style={{ position: "absolute", width: "110%", height: "110%", pointerEvents: "none", animation: "spin-slow 18s linear infinite", opacity: 0.35 }} viewBox="0 0 400 400" fill="none">
      <ellipse cx="200" cy="200" rx="190" ry="70" stroke="url(#orbitGrad)" strokeWidth="1.5" strokeDasharray="8 14" />
      <defs><linearGradient id="orbitGrad" x1="0" y1="0" x2="400" y2="0"><stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" /><stop offset="40%" stopColor="#8B5CF6" stopOpacity="1" /><stop offset="100%" stopColor="#00D4FF" stopOpacity="0.4" /></linearGradient></defs>
    </svg>
    <div style={{ position: "relative", width: "clamp(220px, 23vw, 400px)", height: "clamp(220px, 23vw, 400px)", borderRadius: "clamp(16px, 1.5vw, 28px)", overflow: "hidden", boxShadow: "0 0 0 1px rgba(139,92,246,0.3), 0 0 60px rgba(139,92,246,0.12), inset 0 0 40px rgba(139,92,246,0.04)", background: "linear-gradient(145deg, rgba(139,92,246,0.08) 0%, rgba(8,7,12,0.95) 50%, rgba(0,212,255,0.04) 100%)" }}>
      <Image src="/assets/vyntra-icon.png" fill priority sizes="(max-width: 768px) 220px, 400px" alt="Vyntra Orbit" style={{ objectFit: "contain", padding: "clamp(16px,2vw,32px)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(139,92,246,0.015) 3px, rgba(139,92,246,0.015) 4px)", pointerEvents: "none", borderRadius: "inherit" }} />
      {[
        { top: 0, left: 0, borderTop: "2px solid rgba(139,92,246,0.7)", borderLeft: "2px solid rgba(139,92,246,0.7)" },
        { top: 0, right: 0, borderTop: "2px solid rgba(139,92,246,0.7)", borderRight: "2px solid rgba(139,92,246,0.7)" },
        { bottom: 0, left: 0, borderBottom: "2px solid rgba(0,212,255,0.5)", borderLeft: "2px solid rgba(0,212,255,0.5)" },
        { bottom: 0, right: 0, borderBottom: "2px solid rgba(0,212,255,0.5)", borderRight: "2px solid rgba(0,212,255,0.5)" },
      ].map((s, i) => (
        <div key={i} style={{ position: "absolute", width: "clamp(14px,1.8vw,24px)", height: "clamp(14px,1.8vw,24px)", ...s }} />
      ))}
    </div>
    <div style={{ position: "absolute", bottom: "-12px", left: "50%", transform: "translateX(-50%)", background: "rgba(8,7,12,0.9)", border: "1px solid rgba(139,92,246,0.35)", borderRadius: 100, padding: "5px 14px", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", backdropFilter: "blur(12px)" }}>
      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00ff88", animation: "pulse-wip 2s infinite" }} />
      <span style={{ fontFamily: "'DM Mono',monospace", fontSize: "clamp(8px,0.6vw,10px)", letterSpacing: "0.15em", color: "rgba(232,232,240,0.6)", textTransform: "uppercase" }}>
        Software · IA · Web
      </span>
    </div>
  </div>
);

/* ── Tech Marquee ── */
const TechMarquee = ({ lang }) => (
  <div className="relative py-7 overflow-hidden border-y border-white/5 bg-black/30">
    <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#08070C] to-transparent z-10" />
    <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#08070C] to-transparent z-10" />
    <div className="flex animate-marquee whitespace-nowrap">
      {[...industries[lang], ...industries[lang]].map((tech, i) => (
        <span key={i} className="mx-6 text-sm font-mono text-white/30 uppercase tracking-widest flex items-center gap-3 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-accent/40" />
          {tech}
        </span>
      ))}
    </div>
  </div>
);

/* ── How We Work ── */
const HowWeWork = ({ lang }) => {
  const steps = [
    {
      num: "01",
      title: lang === "es" ? "Discovery & Arquitectura" : "Discovery & Architecture",
      desc: lang === "es" ? "Analizamos tu negocio, definimos la arquitectura técnica y creamos el roadmap de tu producto." : "We analyze your business, define the technical architecture, and create your product roadmap.",
    },
    {
      num: "02",
      title: lang === "es" ? "Desarrollo Ágil" : "Agile Development",
      desc: lang === "es" ? "Sprints semanales con entregas visibles. Tu proyecto avanza cada semana con revisiones en tiempo real." : "Weekly sprints with visible deliverables. Your project advances every week with real-time reviews.",
    },
    {
      num: "03",
      title: lang === "es" ? "Lanzamiento & Escala" : "Launch & Scale",
      desc: lang === "es" ? "Desplegamos a producción con monitoreo activo. Iteramos basándonos en datos y métricas reales." : "We deploy to production with active monitoring. We iterate based on real data and metrics.",
    },
  ];

  return (
    <section className="py-12 lg:py-16 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 space-y-3">
          <h3 className="text-accent font-mono text-sm tracking-widest uppercase">
            {lang === "es" ? "Proceso" : "Process"}
          </h3>
          <h2 className="text-3xl md:text-5xl font-bold font-syne text-white">
            {lang === "es" ? "Cómo Trabajamos" : "How We Work"}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 relative">
          <div className="hidden md:block absolute top-8 left-[16.66%] right-[16.66%] h-px bg-gradient-to-r from-accent/0 via-accent/40 to-accent/0" />

          {steps.map((step, idx) => (
            <div key={idx} className="relative flex flex-col items-center text-center px-6 py-2">
              <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mb-5 relative z-10">
                <span className="font-syne text-2xl font-bold text-accent">{step.num}</span>
              </div>
              <h3 className="text-xl font-bold font-syne text-white mb-3">{step.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed max-w-xs">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ── Productos propios: Orbix destacado + suite con su estado real ── */
const ProductsSection = ({ lang }) => {
  const es = lang === "es";
  const products = [
    { name: "Revvo", appIcon: "/assets/revvo-icon.png", color: "#FB923C", ready: true, url: "https://revvo.vyntraorbit.com",
      line: es ? "Vitrina web de vehículos, inventario con estados y CRM de interesados para concesionarios y compraventas." : "Vehicle web showroom, inventory with statuses and a lead CRM for dealerships.",
      focus: es ? "Concesionarios" : "Car dealerships" },
    { name: "SyncDealer", appIcon: "/assets/syncdealer-icon.png", color: "#34D399", ready: true, url: "https://syncdealer.vyntraorbit.com",
      line: es ? "Comisiones y nómina de asesores: registra cada venta, calcula las comisiones solas y genera los recibos en PDF." : "Advisor commissions and payroll: logs every sale, calculates commissions and generates PDF payslips.",
      focus: es ? "Equipos comerciales" : "Sales teams" },
    { name: "Emissary", appIcon: "/assets/emissary-icon.png", color: "#A78BFA", ready: true, url: "https://emissary.vyntraorbit.com",
      line: es ? "Una versión más ligera de Orbix para uso personal y pequeños emprendimientos: tu WhatsApp responde con el menú que tú armas, muestra tu catálogo y anota cada contacto." : "A lighter Orbix for personal use and small businesses: your WhatsApp replies with the menu you build, shows your catalog and logs every contact.",
      focus: es ? "Emprendedores y uso personal" : "Entrepreneurs & personal use" },
    { name: "IvyOS", icon: GiMapleLeaf, color: "#4ADE80", ready: false,
      line: es ? "Inventario y punto de venta para negocios físicos: stock, caja, turnos y proveedores en un solo lugar." : "Inventory and point of sale for physical businesses: stock, register, shifts and suppliers in one place.",
      focus: es ? "Tiendas y negocios físicos" : "Stores and physical businesses" },
  ];
  const orbixPoints = es
    ? ["Responde en segundos, también de noche y los fines de semana", "Agenda citas, cotiza y envía links de pago", "Tu equipo toma el chat cuando quiera", "Seguimiento de cada cliente, de qué anuncio llegó y en qué va"]
    : ["Answers in seconds, also at night and on weekends", "Books appointments, quotes and sends payment links", "Your team takes over whenever it wants", "Tracks every customer, which ad they came from and where they stand"];

  return (
    <section id="productos" className="py-12 lg:py-20 relative z-10 scroll-mt-24">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-10 space-y-3">
          <h3 className="text-accent font-mono text-sm tracking-widest uppercase">{es ? "Productos propios" : "Our products"}</h3>
          <h2 className="text-3xl md:text-5xl font-bold font-syne text-white">
            {es ? "Software listo para tu negocio" : "Software ready for your business"}
          </h2>
          <p className="text-white/55 leading-relaxed">
            {es ? "Productos que ya construimos y que adaptamos a cómo trabaja tu negocio, sin empezar desde cero." : "Products we already built and adapt to how your business works, without starting from scratch."}
          </p>
        </div>

        {/* Orbix destacado */}
        <div className="vo-surface grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 items-center mb-8" style={{ padding: "clamp(24px,3.5vw,48px)" }}>
          <div className="flex flex-col gap-5">
            <span className="vo-label" style={{ color: "#22d3ee" }}>{es ? "Producto estrella · Disponible" : "Flagship · Available"}</span>
            <h3 className="font-syne text-3xl md:text-4xl font-bold text-white leading-tight">
              Orbix: {es ? "el CRM con agente de IA para WhatsApp, Instagram y Messenger" : "the CRM with an AI agent for WhatsApp, Instagram and Messenger"}
            </h3>
            <p className="text-white/60 leading-relaxed">
              {es ? "Tus clientes escriben y Orbix les responde al instante, con tus precios, tu inventario y tus horarios. Para clínicas, concesionarios y tiendas." : "Your customers write and Orbix answers instantly, with your prices, inventory and schedule. For clinics, dealerships and stores."}
            </p>
            <ul className="flex flex-col gap-2.5">
              {orbixPoints.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-white/75 text-sm"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />{p}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href={ORBIX_URL} target="_blank" rel="noopener" className="px-7 py-3.5 bg-accent hover:bg-accent/90 text-white rounded-full font-medium flex items-center gap-2 transition-all">
                {es ? "Ver Orbix y su demo" : "See Orbix and its demo"} <FiArrowRight />
              </a>
              <Link href="/contact" className="px-7 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full font-medium transition-all">
                {es ? "Diagnóstico gratis" : "Free diagnosis"}
              </Link>
            </div>
          </div>
          <a href={ORBIX_URL} target="_blank" rel="noopener" className="block">
            <ShotFrame src="/assets/work/orbix-clinica.webp" alt={es ? "Orbix para clínicas: citas de hoy, confirmadas, conversaciones de la semana y pacientes en seguimiento" : "Orbix for clinics: today's appointments, confirmations, weekly conversations and patients in follow-up"} width={2400} height={1478} caption={es ? "Orbix · Clínicas · Datos de prueba" : "Orbix · Clinics · Test data"} />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((c) => {
            const Icon = c.icon;
            return (
              <motion.div key={c.name} className="vo-card" whileHover={{ scale: 1.03, y: -5 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{ padding: "clamp(22px,2vw,30px)", display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="flex items-center justify-between">
                  {c.appIcon ? (
                    <Image src={c.appIcon} alt="" width={48} height={48} aria-hidden="true" className="rounded-[12px]" />
                  ) : (
                    <div style={{ width: 48, height: 48, borderRadius: "50%", background: `${c.color}14`, border: `1px solid ${c.color}55`, display: "flex", alignItems: "center", justifyContent: "center", color: c.color }}>
                      <Icon size={21} />
                    </div>
                  )}
                  <span className="text-[11px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full" style={c.ready ? { color: "#4ADE80", background: "rgba(74,222,128,0.1)" } : { color: "rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)" }}>
                    {c.ready ? (es ? "Disponible" : "Available") : (es ? "Próximamente" : "Coming soon")}
                  </span>
                </div>
                <span className="font-syne text-2xl font-bold text-white">{c.name}</span>
                <p className="text-white/60 text-sm leading-relaxed flex-1">{c.line}</p>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <span className="vo-label" style={{ textTransform: "none", letterSpacing: "0.03em", color: c.color }}>{c.focus}</span>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener" className="text-sm font-semibold text-white/80 hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0">
                      {es ? "Ver" : "See"} {c.name} <FiArrowRight size={14} />
                    </a>
                  ) : c.ready && (
                    <Link href="/contact" className="text-sm font-semibold text-white/80 hover:text-white flex items-center gap-1 whitespace-nowrap shrink-0">
                      {es ? "Pedir demo" : "Request demo"} <FiArrowRight size={14} />
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ── Direct contact — solo operator as advantage ── */
const DirectContactSection = ({ lang, t }) => (
  <section className="py-10 lg:py-14 relative z-10">
    <div className="container mx-auto px-4">
      <div className="vo-surface grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-10 items-center" style={{ padding: "clamp(32px,4vw,56px)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span className="vo-label">{t.directContact.label}</span>
          <h2 className="text-3xl md:text-4xl font-bold font-syne text-white leading-tight">
            {t.directContact.title}
          </h2>
          <p className="text-white/60 leading-relaxed max-w-2xl">{t.directContact.body}</p>
        </div>
        <div
          style={{
            background: "rgba(0,0,0,0.25)",
            border: "1px solid rgba(139,92,246,0.25)",
            borderRadius: "var(--vo-radius-md)",
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00ff88", animation: "pulse-wip 2s infinite", flexShrink: 0 }} />
            <span className="vo-label" style={{ color: "#00ff88" }}>
              {lang === "es" ? "Disponible ahora" : "Available now"}
            </span>
          </div>
          <span className="font-syne text-xl font-bold text-white">Mauricio Rodríguez</span>
          <span className="text-white/50 text-sm">
            {lang === "es" ? "Fundador & Desarrollador Full-Stack" : "Founder & Full-Stack Developer"}
          </span>
          <span className="text-white/40 text-sm">{lang === "es" ? "Colombia · atención en toda Latinoamérica" : "Colombia · serving all of Latin America"}</span>
        </div>
      </div>
    </div>
  </section>
);

/* ── Switch providers CTA ── */
const SwitchCtaSection = ({ t }) => (
  <section className="py-8 lg:py-10 relative z-10">
    <div className="container mx-auto px-4">
      <div
        className="vo-card"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
          padding: "clamp(24px,2.5vw,36px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 18, maxWidth: 640 }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "#C4B5FD" }}>
            <FiRefreshCw size={18} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span className="vo-label">{t.switchCta.label}</span>
            <span className="font-syne text-xl font-bold text-white">{t.switchCta.title}</span>
            <p className="text-white/55 text-sm leading-relaxed">{t.switchCta.body}</p>
          </div>
        </div>
        <Link href="/contact" className="btn-glow" style={{ flexShrink: 0 }}>
          {t.switchCta.cta}
          <FiArrowRight />
        </Link>
      </div>
    </div>
  </section>
);

/* ── Final CTA ── */
const FinalCTA = ({ lang }) => (
  <section className="relative py-14 lg:py-20 overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-accent/5 to-transparent pointer-events-none" />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 blur-[150px] rounded-full pointer-events-none" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-4xl mx-auto text-center space-y-6">
        <h2 className="text-4xl md:text-6xl font-bold font-syne text-white leading-tight">
          {lang === "es"
            ? "¿Cuántos clientes se te están yendo sin respuesta?"
            : "How many customers are you losing without an answer?"}
        </h2>
        <p className="text-lg text-white/50 max-w-2xl mx-auto leading-relaxed">
          {lang === "es"
            ? "Te hacemos gratis un diagnóstico de cómo atiende tu negocio por WhatsApp y su página web, y te mostramos qué mejorar. Sin compromiso."
            : "We'll run a free diagnosis of how your business handles WhatsApp and its website, and show you what to improve. No strings attached."}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <FlipButton asChild>
            <Link
              href="/contact"
              className="rounded-full font-semibold text-lg shadow-lg shadow-accent/20"
              style={{ padding: "20px 40px" }}
            >
              <FlipButtonFront className="bg-accent text-white gap-3">
                <FiPhone className="w-5 h-5" />
                {lang === "es" ? "Pedir diagnóstico gratis" : "Get a free diagnosis"}
                <FiArrowRight />
              </FlipButtonFront>
              <FlipButtonBack className="bg-white text-[#08070C] gap-3">
                {lang === "es" ? "¡Hablemos ahora!" : "Let's talk now!"}
                <FiArrowRight />
              </FlipButtonBack>
            </Link>
          </FlipButton>
          <a
            href="https://wa.me/573177686358"
            target="_blank"
            rel="noopener noreferrer"
            className="px-10 py-5 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-[#25D366] rounded-full font-semibold text-lg transition-all flex items-center gap-3"
          >
            <FaWhatsapp className="w-5 h-5" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default function Home() {
  const { t, lang } = useLang();

  const splitFeaturesSaaS = [
    lang === "es" ? "Dashboards personalizados en tiempo real" : "Custom real-time dashboards",
    lang === "es" ? "Gestión de inventarios y catálogos" : "Inventory & catalog management",
    lang === "es" ? "Integración con WhatsApp y CRM" : "WhatsApp & CRM integration",
    lang === "es" ? "Reportes y métricas automatizadas" : "Automated reports & metrics",
  ];

  const splitFeaturesAI = [
    lang === "es" ? "Atención 24/7, y tu equipo toma el control cuando quiera" : "24/7 service, and your team takes over whenever it wants",
    lang === "es" ? "Calificación automática de leads" : "Automatic lead qualification",
    lang === "es" ? "Presentación de catálogos por chat" : "Catalog presentation via chat",
    lang === "es" ? "Agendamiento inteligente de citas" : "Smart appointment scheduling",
  ];

  const infraItems = [
    {
      title: lang === "es" ? "Siempre en línea" : "Always online",
      description: lang === "es" ? "Tu sistema y tu página funcionan rápido en celular y computador, sin caídas cuando más clientes llegan." : "Your system and website run fast on phone and desktop, with no downtime when customers arrive.",
      icon: "server",
      features: lang === "es" ? ["Carga rápida", "Optimizado para celular", "Hosting incluido"] : ["Fast loading", "Mobile-first", "Hosting included"],
    },
    {
      title: lang === "es" ? "Tus datos seguros" : "Your data, secure",
      description: lang === "es" ? "Información de tus clientes protegida, con copias de seguridad y cumplimiento de la Ley 1581 de datos personales." : "Customer information protected, with backups and compliance with Colombian data law.",
      icon: "code",
      features: lang === "es" ? ["Copias de seguridad", "Accesos por rol", "Ley 1581"] : ["Backups", "Role-based access", "Data compliance"],
    },
    {
      title: lang === "es" ? "Entregas cada semana" : "Weekly deliveries",
      description: lang === "es" ? "Ves avances reales cada semana y apruebas antes de que salga a producción. Sin sorpresas al final." : "You see real progress every week and approve before launch. No surprises at the end.",
      icon: "zap",
      features: lang === "es" ? ["Avances semanales", "Tu aprobación", "Lanzamiento sin caídas"] : ["Weekly progress", "Your approval", "Zero-downtime launch"],
    },
    {
      title: lang === "es" ? "Soporte 24/7" : "24/7 support",
      description: lang === "es" ? "Monitoreo continuo y alertas automáticas. Si algo falla, lo resolvemos con prioridad." : "Continuous monitoring and automatic alerts. If something fails, we fix it with priority.",
      icon: "shield",
      features: lang === "es" ? ["Monitoreo 24/7", "Alertas automáticas", "Atención prioritaria"] : ["24/7 monitoring", "Automatic alerts", "Priority support"],
    },
  ];


  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 40s linear infinite; }
        @media(min-width:1024px){
          .home-grid  { grid-template-columns: 1fr clamp(240px,24vw,420px) !important; gap: clamp(40px,4vw,80px) !important; }
          .text-col   { order: 1 !important; }
          .logo-col   { order: 2 !important; }
        }
      `}</style>

      {/* ── HERO SECTION — the one orchestrated motion moment ── */}
      <section className="relative min-h-[calc(100svh-80px)] lg:min-h-0 flex items-center justify-center py-12 lg:py-16 overflow-hidden">
        <StarsBackground
          starColor="#C4B5FD"
          factor={0.02}
          speed={70}
          pointerEvents={false}
          className="absolute inset-0 z-0"
          style={{ background: "transparent" }}
        />
        <div style={{ position: "absolute", top: "-5%", left: "25%", width: "50vw", height: "50vw", maxWidth: 700, maxHeight: 700, borderRadius: "50%", pointerEvents: "none", background: "radial-gradient(circle,rgba(139,92,246,0.07) 0%,transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "5%", right: "5%", width: "35vw", height: "35vw", maxWidth: 500, maxHeight: 500, borderRadius: "50%", pointerEvents: "none", background: "radial-gradient(circle,rgba(0,212,255,0.04) 0%,transparent 70%)" }} />

        <div className="container mx-auto px-4 z-10 relative max-w-7xl">
          <div className="home-grid grid gap-12 items-center">
            <div className="text-col flex flex-col gap-6 order-2">
              <div className="flex items-center gap-3 animate-fade-up">
                <span className="w-8 h-px bg-accent" />
                <span className="font-mono text-xs uppercase tracking-widest text-white/50">
                  {t.home.role}
                </span>
              </div>

              <h1 className="font-syne text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight animate-fade-up">
                <span className="block text-white/70 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold">{t.home.greeting}</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-accent to-cyan-400">
                  {t.home.name}
                </span>
                {t.home.nameSub && (
                  <span className="block text-white/90 text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold mt-1">{t.home.nameSub}</span>
                )}
              </h1>

              <p className="text-lg text-white/60 max-w-xl leading-relaxed animate-fade-up">
                {t.home.bio}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-4 animate-fade-up">
                <Link href="/contact" className="px-8 py-4 bg-accent hover:bg-accent/90 text-white rounded-full font-medium transition-all group flex items-center gap-2">
                  {t.home.heroCtaPrimary}
                  <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/#productos" className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full font-medium transition-all">
                  {t.home.heroCtaSecondary}
                </Link>
              </div>

              <div className="flex items-center gap-6 pt-8 mt-4 border-t border-white/5 animate-fade-up">
                {t.stats.map((s, i) => (
                  <div key={i} className="flex flex-col">
                    <span className="font-syne text-3xl font-bold text-white">{s.num}+</span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-white/40">{s.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="logo-col order-1 flex justify-center pb-8 lg:pb-0 animate-fade-up">
              <LogoCard />
            </div>
          </div>
        </div>
      </section>

      {/* ── TECH MARQUEE ── */}
      <Reveal><TechMarquee lang={lang} /></Reveal>

      {/* ── SOLUTIONS ECOSYSTEM ── */}
      <Reveal>
        <BentoGrid
          items={t.services.items}
          title={lang === "es" ? "Nuestras Soluciones" : "Our Solutions"}
          subtitle={lang === "es" ? "Lo Que Construimos Para Ti" : "What We Build For You"}
        />
      </Reveal>

      {/* ── PRODUCTOS ── */}
      <Reveal><ProductsSection lang={lang} /></Reveal>

      {/* ── SPLIT: ENTERPRISE MANAGEMENT SYSTEMS ── */}
      <Reveal>
        <SplitSection
          title={lang === "es" ? "Software a la medida de tu operación" : "Software built around your operation"}
          subtitle={lang === "es" ? "Software a Medida" : "Custom Software"}
          description={lang === "es"
            ? "Centraliza toda tu operación en un solo ecosistema digital. Construimos plataformas que gestionan inventarios, ventas, comisiones y relaciones con clientes — adaptadas exactamente a cómo funciona tu negocio."
            : "Centralize your entire operation into a single digital ecosystem. We build platforms that manage inventory, sales, commissions, and client relationships — tailored exactly to how your business works."}
          features={splitFeaturesSaaS}
          image={{ src: "/assets/work/revvo-inventario.webp", width: 2400, height: 1438, alt: lang === "es" ? "Revvo: inventario de vehículos con su estado, disponible o reservado" : "Revvo: vehicle inventory with each status, available or reserved", caption: lang === "es" ? "Revvo · Inventario · Datos de prueba" : "Revvo · Inventory · Test data" }}
          ctaText={lang === "es" ? "Conocer Revvo" : "Discover Revvo"}
          ctaLink="https://revvo.vyntraorbit.com"
        />
      </Reveal>

      {/* ── SPLIT: AI AUTOMATION ── */}
      <Reveal>
        <SplitSection
          title={lang === "es" ? "Automatización Inteligente" : "Intelligent Automation"}
          subtitle={lang === "es" ? "IA & WhatsApp" : "AI & WhatsApp"}
          description={lang === "es"
            ? "Un agente con IA que conoce tu negocio, responde a tus clientes en segundos, presenta tus productos y deja citas y ventas listas. Así funciona Orbix, nuestro CRM para WhatsApp."
            : "An AI agent that knows your business, answers customers in seconds, presents your products and leaves appointments and sales ready. That's Orbix, our CRM for WhatsApp."}
          features={splitFeaturesAI}
          image={{ src: "/assets/work/orbix-concesionario.webp", width: 2400, height: 1478, alt: lang === "es" ? "Orbix para concesionarios: el asesor IA responde por WhatsApp con precio y kilometraje, y pasa el chat a un asesor" : "Orbix for dealerships: the AI advisor answers on WhatsApp with price and mileage, then hands the chat to a salesperson", caption: lang === "es" ? "Orbix · Concesionarios · Datos de prueba" : "Orbix · Dealerships · Test data" }}
          reverse={true}
          ctaText={lang === "es" ? "Conocer Orbix" : "Discover Orbix"}
          ctaLink={ORBIX_URL}
        />
      </Reveal>

      {/* ── HOW WE WORK ── */}
      <div className="relative border-y border-white/5 bg-black/30">
        <Reveal><HowWeWork lang={lang} /></Reveal>
      </div>

      {/* ── DIRECT CONTACT ── */}
      <Reveal><DirectContactSection lang={lang} t={t} /></Reveal>

      {/* ── SWITCH PROVIDERS CTA ── */}
      <Reveal><SwitchCtaSection t={t} /></Reveal>

      {/* ── INFRASTRUCTURE GRID ── */}
      <Reveal>
        <BentoGrid
          items={infraItems}
          title={t.home.featuresTitle}
          subtitle={t.home.featuresSubtitle}
        />
      </Reveal>

      {/* ── FINAL CTA ── */}
      <Reveal><FinalCTA lang={lang} /></Reveal>
    </div>
  );
}
