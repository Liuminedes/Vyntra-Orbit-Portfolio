"use client";
import { useEffect } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";

/*
  El logo de Vyntra Orbit en 3D: planeta con contorno de neón blanco, su anillo inclinado que pasa por
  delante y por detrás, el círculo violeta del logo y una luna que orbita y se esconde tras el planeta.
  Solo CSS 3D (estilos "Planeta del inicio" en globals.css). 1em = 1/20 del ancho.
*/

// Estrellas fijas (posición en %, tamaño en em, retraso del titileo); fijas para que servidor y navegador coincidan.
const STARS = [
  [8, 14, 0.18, 0], [22, 6, 0.12, 1.2], [88, 10, 0.2, 0.6], [94, 38, 0.12, 2], [4, 52, 0.14, 1.6],
  [12, 86, 0.2, 0.3], [30, 94, 0.12, 2.4], [70, 92, 0.16, 1], [92, 76, 0.2, 1.8], [80, 22, 0.1, 2.8],
  [50, 3, 0.14, 0.9], [62, 97, 0.1, 2.2], [2, 30, 0.1, 3], [97, 58, 0.14, 0.4],
];

export default function OrbitPlanet() {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 60, damping: 16 });
  const ry = useSpring(0, { stiffness: 60, damping: 16 });

  // Paralaje suave con el mouse en toda la ventana
  useEffect(() => {
    if (reduce) return;
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      ry.set((e.clientX / window.innerWidth - 0.5) * 18);
      rx.set(-(e.clientY / window.innerHeight - 0.5) * 14);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, rx, ry]);

  return (
    <div className="op" aria-hidden="true">
      <div className="op-space">
        {STARS.map(([x, y, s, d], i) => (
          <span key={i} className="op-star" style={{ left: `${x}%`, top: `${y}%`, width: `${s}em`, height: `${s}em`, animationDelay: `${d}s` }} />
        ))}
      </div>
      <motion.div className="op-scene" style={{ rotateX: rx, rotateY: ry }}>
        <div className="op-halo" />
        <div className="op-plane op-orbit">
          <div className="op-path" />
          <div className="op-spinner">
            <div className="op-moon-at">
              <div className="op-counter"><div className="op-face"><span className="op-moon" /></div></div>
            </div>
          </div>
        </div>
        <div className="op-planet"><span className="op-bands" /><span className="op-shade" /></div>
        <div className="op-plane op-ringplane"><div className="op-ring" /></div>
      </motion.div>
      <div className="op-pill">
        <span className="op-live" />
        Software · IA · Web
      </div>
    </div>
  );
}
