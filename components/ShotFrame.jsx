import Image from "next/image";

/* Captura de la demo, completa y sin recortes, con su pie de foto. */
export default function ShotFrame({ src, alt, width, height, caption, sizes = "(max-width: 1024px) 100vw, 55vw" }) {
  return (
    <figure className="m-0">
      {/* La captura ya trae su propio marco de ventana (el de la demo), así que aquí solo va la sombra */}
      <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className="block h-auto w-full rounded-[14px] shadow-[0_30px_80px_rgba(124,58,237,0.25)]" />
      {caption && <figcaption className="mt-3 text-[13px] text-white/40">{caption}</figcaption>}
    </figure>
  );
}
