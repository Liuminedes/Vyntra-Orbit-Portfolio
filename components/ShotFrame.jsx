import Image from "next/image";

/* Captura real dentro de un marco de ventana, como en la landing de Orbix: la imagen se muestra completa, sin recortes. */
export default function ShotFrame({ src, alt, width, height, caption, sizes = "(max-width: 1024px) 100vw, 55vw" }) {
  return (
    <figure className="m-0">
      <div className="overflow-hidden rounded-[18px] border border-white/10 bg-[#15141c] shadow-[0_30px_80px_rgba(124,58,237,0.25)]">
        <div className="flex h-8 items-center gap-1.5 px-4" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </div>
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} className="block w-full h-auto bg-white" />
      </div>
      {caption && <figcaption className="mt-3 text-[13px] text-white/40">{caption}</figcaption>}
    </figure>
  );
}
