"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiGithub, FiMaximize2, FiX } from "react-icons/fi";
import { useLang } from "@/lib/LangContext";
import Image from "next/image";
import MobileProjectCard from "@/components/MobileProjectCard";
import Reveal from "@/components/Reveal";
import { hasScene } from "@/components/ProductScene";
import ProductSceneGL from "@/components/ProductSceneGL";
import ShotStage from "@/components/ShotStage";

// Orden de la página: Orbix primero, luego los productos con landing propia y después el resto.
const FEATURED = ["Orbix", "Revvo", "SyncDealer", "Emissary"];

// Capturas reales de cada demo, con notas que solo describen lo que se ve en la imagen.
const INSIDE = {
  Orbix: { color: "#8B5CF6", h: 1478, es: ["Del chat al pago, etapa por etapa", "Cada cliente en la etapa en la que va"], en: ["From chat to payment, stage by stage", "Every customer in their current stage"],
    line: { es: "Cada conversación avanza sola por el embudo hasta el pago, y ves en qué va cada cliente.", en: "Each conversation moves through the funnel to payment, and you see where every customer stands." } },
  Revvo: { color: "#FB923C", h: 1438, es: ["Filtros por marca, tipo y transmisión", "Tu vitrina en línea para compartir"], en: ["Filters by make, type and transmission", "Your online showroom to share"],
    line: { es: "El catálogo público que tus clientes ven y que se actualiza con tu inventario.", en: "The public catalog your customers see, updated with your inventory." } },
  SyncDealer: { color: "#34D399", h: 1438, es: ["La comisión de cada asesor, calculada", "Por revisar, aprobada, validada o rechazada"], en: ["Each advisor's commission, calculated", "To review, approved, validated or rejected"],
    line: { es: "Registras las ventas y SyncDealer calcula la comisión de cada asesor.", en: "You log the sales and SyncDealer calculates each advisor's commission." } },
  Emissary: { color: "#A78BFA", h: 1438, es: ["Ves quién pide hablar con un asesor", "Tomas el control cuando quieras"], en: ["See who asks for a person", "Take over whenever you want"],
    line: { es: "Tus conversaciones de WhatsApp en un solo lugar, con el bot atendiendo por ti.", en: "Your WhatsApp conversations in one place, with the bot answering for you." } },
};

function ProjectCard({ project, lang, t, onExpand }) {
  return (
    <div className="group flex flex-col rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-accent/50 transition-colors duration-500 relative">
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {hasScene(project.category) ? (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_60%,rgba(139,92,246,0.12),transparent_70%)]">
            <ProductSceneGL name={project.category} lang={lang} className="max-w-[78%]" />
          </div>
        ) : project.image ? (
          <>
            <Image
              src={project.image}
              alt={project.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm z-10 gap-4">
              <button
                onClick={() => onExpand(project)}
                className="w-12 h-12 rounded-full bg-accent text-white flex items-center justify-center hover:scale-110 transition-transform"
                title={lang === "es" ? "Ampliar Vista" : "Expand View"}
              >
                <FiMaximize2 size={20} />
              </button>
              {project.live && (
                <a href={project.live} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform" title={t.work.live}>
                  <FiArrowUpRight size={20} />
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-[#333] text-white flex items-center justify-center hover:scale-110 transition-transform" title={t.work.github}>
                  <FiGithub size={20} />
                </a>
              )}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4">
            <MobileProjectCard category={project.category} lang={lang} />
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-4 gap-4">
          <div>
            <span className="text-accent font-mono text-xs tracking-widest uppercase mb-2 block">
              {project.category}
            </span>
            <h3 className="text-xl font-bold font-syne text-white group-hover:text-accent transition-colors">
              {project.title}
            </h3>
          </div>
          <div className="shrink-0 flex flex-col items-end gap-1.5">
            {project.badge === "in-dev" ? (
              <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[10px] font-mono uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
                {t.work.inDev}
              </span>
            ) : (
              <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-mono uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                {t.work.completed}
              </span>
            )}
          </div>
        </div>

        <p className="text-white/60 text-sm leading-relaxed mb-6 line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
          {project.description}
        </p>

        <div className="mt-auto flex flex-wrap gap-2">
          {project.stack.map((tech, i) => (
            <span key={i} className="px-2.5 py-1 text-[10px] font-mono rounded-full bg-white/5 text-white/50 border border-white/5">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Actions({ project, lang, onExpand, short }) {
  return (
    <div className="flex flex-wrap gap-3">
      {project.live && (
        <a href={project.live} target="_blank" rel="noopener noreferrer" className="px-6 py-3 bg-accent hover:bg-accent/90 text-white rounded-full text-sm font-semibold flex items-center gap-2 transition-all">
          {short ? `${lang === "es" ? "Ver" : "See"} ${project.category}` : lang === "es" ? `Ver ${project.category} y su demo` : `See ${project.category} and its demo`} <FiArrowUpRight />
        </a>
      )}
      {project.image && (
        <button onClick={() => onExpand(project)} className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full text-sm font-semibold flex items-center gap-2 transition-all">
          <FiMaximize2 /> {short ? (lang === "es" ? "Captura" : "Screenshot") : lang === "es" ? "Ver captura real" : "See real screenshot"}
        </button>
      )}
    </div>
  );
}

const Stack = ({ stack }) => (
  <div className="flex flex-wrap gap-2">
    {stack.map((tech) => (
      <span key={tech} className="px-2.5 py-1 text-[10px] font-mono rounded-full bg-white/5 text-white/50 border border-white/5">{tech}</span>
    ))}
  </div>
);

/* Orbix: bloque grande con su escena */
function FlagshipCard({ project, lang, t, onExpand }) {
  return (
    <div className="vo-surface grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 lg:gap-10 items-center overflow-hidden" style={{ padding: "clamp(22px,3.5vw,48px)" }}>
      <ProductSceneGL name={project.category} lang={lang} />
      <div className="flex flex-col gap-5">
        <span className="vo-label" style={{ color: "#22d3ee" }}>{lang === "es" ? "Producto estrella" : "Flagship product"} · {t.work.completed}</span>
        <h3 className="font-syne text-3xl md:text-4xl font-bold text-white leading-tight">{project.title}</h3>
        <p className="text-white/60 leading-relaxed">{project.description}</p>
        <Stack stack={project.stack} />
        <Actions project={project} lang={lang} onExpand={onExpand} />
      </div>
    </div>
  );
}

/* Revvo, SyncDealer y Emissary: tarjeta con escena arriba */
function ProductCard({ project, lang, t, onExpand }) {
  return (
    <div className="vo-card h-full flex flex-col gap-5" style={{ padding: "clamp(20px,2vw,28px)" }}>
      <ProductSceneGL name={project.category} lang={lang} className="ps-compact" />
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-syne text-xl font-bold text-white leading-snug">{project.title}</h3>
        <span className="shrink-0 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-mono uppercase tracking-wider">{t.work.completed}</span>
      </div>
      <p className="text-white/60 text-sm leading-relaxed flex-1">{project.description}</p>
      <Stack stack={project.stack} />
      <Actions project={project} lang={lang} onExpand={onExpand} short />
    </div>
  );
}

export default function Work() {
  const { t, lang } = useLang();
  const projects = t.work.projects;
  const [flagship, ...products] = FEATURED.map((name) => projects.find((p) => p.category === name)).filter(Boolean);
  const rest = projects.filter((p) => !FEATURED.includes(p.category));
  const [activeDemo, setActiveDemo] = useState(null);

  return (
    <section className="min-h-screen py-32 relative z-10">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="container mx-auto px-4">
        <Reveal className="max-w-3xl mx-auto text-center mb-14">
          <h3 className="text-accent font-mono text-sm tracking-widest uppercase mb-4">
            {t.nav.work}
          </h3>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold font-syne text-white">
            {lang === "en" ? "Selected Projects" : "Proyectos Destacados"}
          </h2>
        </Reveal>

        {flagship && (
          <Reveal className="mb-8">
            <FlagshipCard project={flagship} lang={lang} t={t} onExpand={setActiveDemo} />
          </Reveal>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-20">
          {products.map((project, idx) => (
            <Reveal key={project.category} delay={idx * 0.08}>
              <ProductCard project={project} lang={lang} t={t} onExpand={setActiveDemo} />
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-syne text-white">
            {lang === "en" ? "What they look like inside" : "Así se ven por dentro"}
          </h2>
          <p className="text-white/50 mt-3">{lang === "en" ? "Real screenshots of each demo, with test data." : "Capturas reales de cada demo, con datos de prueba."}</p>
        </Reveal>
        <div className="flex flex-col gap-20 lg:gap-28 mb-24">
          {[flagship, ...products].filter(Boolean).map((project, idx) => {
            const inside = INSIDE[project.category];
            const reverse = idx % 2 === 1;
            const ys = [12, 80];
            return (
              <div key={project.category} className={`flex flex-col ${reverse ? "lg:flex-row-reverse" : "lg:flex-row"} items-center gap-8 lg:gap-14`}>
                <div className="w-full lg:w-[38%] space-y-4">
                  <span className="vo-label" style={{ color: inside.color }}>{project.category}</span>
                  <p className="text-white/75 text-lg leading-relaxed">{inside.line[lang === "en" ? "en" : "es"]}</p>
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
                      {lang === "en" ? "Try the demo" : "Probar la demo"} <FiArrowUpRight />
                    </a>
                  )}
                </div>
                <div className="w-full lg:w-[62%]">
                  <ShotStage src={project.image} width={2400} height={inside.h} alt={project.title} color={inside.color} reverse={reverse}
                    caption={`${project.category} · ${lang === "en" ? "Test data" : "Datos de prueba"}`}
                    notes={inside[lang === "en" ? "en" : "es"].map((text, i) => ({ text, x: i ? -3 : 40, y: ys[i] }))} />
                </div>
              </div>
            );
          })}
        </div>

        <Reveal className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold font-syne text-white">
            {lang === "en" ? "More projects" : "Más proyectos"}
          </h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {rest.map((project, idx) => (
            <Reveal key={project.category + idx} delay={(idx % 3) * 0.08}>
              <ProjectCard project={project} lang={lang} t={t} onExpand={setActiveDemo} />
            </Reveal>
          ))}
        </div>
      </div>

      {/* Interactive Demo Modal (real screenshots only) */}
      <AnimatePresence>
        {activeDemo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-12 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-6xl max-h-full flex flex-col bg-[#0A0A0E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-accent animate-pulse"></div>
                  <h3 className="font-syne font-bold text-white text-lg">{activeDemo.title}</h3>
                  <span className="hidden sm:block text-white/40 font-mono text-xs uppercase tracking-widest border-l border-white/10 pl-4">
                    {lang === "es" ? "Demo Interactiva" : "Interactive Demo"}
                  </span>
                </div>
                <button
                  onClick={() => setActiveDemo(null)}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
                >
                  <FiX size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-auto p-4 md:p-8 custom-scrollbar relative bg-black/20 flex items-center justify-center min-h-[60vh]">
                {activeDemo.image ? (
                  <div className="relative w-full h-full min-h-[60vh] rounded-xl overflow-hidden border border-white/5">
                    <Image
                      src={activeDemo.image}
                      alt={activeDemo.title}
                      fill
                      className="object-contain"
                      sizes="100vw"
                      quality={100}
                    />
                  </div>
                ) : (
                  <div className="text-white/40 font-mono">No Image Available</div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
