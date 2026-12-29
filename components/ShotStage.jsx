"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/*
  Captura real en un "escenario": llega inclinada y se endereza a medida que haces scroll, con un brillo
  que la recorre, grosor detrás y notas que flotan por delante. La imagen se muestra tal cual, sin tocarla.
  notes: [{ text, x, y }] con x, y en % sobre la captura.
*/
export default function ShotStage({ src, alt, width, height, caption, notes = [], reverse = false, color = "#8B5CF6", sizes = "(max-width: 1024px) 100vw, 55vw" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const side = reverse ? -1 : 1;
  const rotateX = useTransform(p, [0, 1], [24, 4]);
  const rotateY = useTransform(p, [0, 1], [side * -26, side * -6]);
  const scale = useTransform(p, [0, 1], [0.86, 1]);
  const glare = useTransform(p, [0, 1], ["-120%", "130%"]);
  const noteOpacity = useTransform(p, [0.55, 0.9], [0, 1]);
  const noteZ = useTransform(p, [0.55, 1], [0, 70]);

  return (
    <figure ref={ref} className="ss m-0" style={{ "--ss-c": color }}>
      <motion.div className="ss-stage" style={reduce ? undefined : { rotateX, rotateY, scale }}>
        <div className="ss-back" style={{ transform: "translateZ(-26px)" }} />
        <div className="ss-back" style={{ transform: "translateZ(-13px)" }} />
        <div className="ss-shot">
          <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className="block h-auto w-full" />
          {!reduce && <motion.span className="ss-glare" style={{ x: glare }} />}
        </div>
        {notes.map((n, i) => (
          <motion.span key={n.text} className="ss-note" style={{ left: `${n.x}%`, top: `${n.y}%`, opacity: reduce ? 1 : noteOpacity, z: reduce ? 0 : noteZ, transitionDelay: `${i * 0.1}s` }}>
            <i />{n.text}
          </motion.span>
        ))}
      </motion.div>
      {caption && <figcaption className="mt-5 text-[13px] text-white/40">{caption}</figcaption>}
    </figure>
  );
}
