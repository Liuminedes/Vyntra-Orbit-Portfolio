import { ImageResponse } from "next/og";

// Imagen que aparece al compartir el link en WhatsApp, Facebook, LinkedIn o X.
export const alt = "Vyntra Orbit: software e IA para que tu negocio venda más";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 90px", background: "radial-gradient(circle at 78% 30%, rgba(139,92,246,0.45), transparent 55%), #08070C", color: "#F4F4F8", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 8, color: "#A78BFA" }}>VYNTRA ORBIT</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontSize: 70, fontWeight: 800, lineHeight: 1.05 }}>
          <span>Software e IA para que</span>
          <span style={{ color: "#C4B5FD" }}>tu negocio venda más</span>
        </div>
        <div style={{ display: "flex", marginTop: 34, fontSize: 30, color: "rgba(244,244,248,0.7)" }}>
          CRM con IA para WhatsApp · Software a la medida · Páginas web
        </div>
        <div style={{ display: "flex", marginTop: 46, fontSize: 26, color: "#22D3EE" }}>Colombia y Latinoamérica · vyntraorbit.com</div>
      </div>
    ),
    size,
  );
}
