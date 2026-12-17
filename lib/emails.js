// Plantillas de correo del formulario. Reciben los campos YA escapados (ver route.js).
// Estilo Apple: claro por defecto, oscuro automático donde el cliente lo respete (Apple Mail, Gmail móvil).
// Tablas y estilos en línea: es lo que respetan Gmail y Outlook.

const SITE = "https://vyntraorbit.com";
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Inter','Segoe UI',Helvetica,Arial,sans-serif;";
const ACCENT = "#6C63FF";

// Los !important pisan los estilos en línea solo cuando el sistema está en modo oscuro.
const DARK = `<style>
  @media (prefers-color-scheme: dark) {
    .bg { background:#000000 !important; }
    .card { background:#1c1c1e !important; }
    .ink { color:#f5f5f7 !important; }
    .mute { color:#98989d !important; }
    .line { border-color:#2c2c2e !important; }
    .soft { background:#2c2c2e !important; }
    .btn { background:#7d75ff !important; }
  }
</style>`;

const button = (href, text) =>
  `<a class="btn" href="${href}" style="${FONT}display:inline-block;background:${ACCENT};color:#ffffff;font-size:15px;font-weight:500;text-decoration:none;padding:13px 28px;border-radius:980px;">${text}</a>`;

const shell = ({ preheader, tag, body, footer }) => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">${DARK}</head>
<body class="bg" style="margin:0;padding:0;background:#f5f5f7;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg" bgcolor="#f5f5f7"><tr><td align="center" style="padding:40px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
      <tr><td align="center" style="padding-bottom:26px;">
        <img src="${SITE}/assets/vyntra-icon.png" width="44" height="44" alt="Vyntra Orbit" style="display:block;border:0;border-radius:50%;">
        <div class="mute" style="${FONT}color:#86868b;font-size:12px;letter-spacing:.04em;margin-top:10px;">${tag}</div>
      </td></tr>
      <tr><td class="card" bgcolor="#ffffff" style="background:#ffffff;border-radius:28px;padding:44px 40px;">${body}</td></tr>
      <tr><td align="center" class="mute" style="${FONT}color:#86868b;font-size:12px;line-height:1.7;padding:26px 12px 0;">${footer}</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

const message = (title, text) => `
  <div class="mute" style="${FONT}color:#86868b;font-size:12px;margin:0 0 8px;">${title}</div>
  <div class="soft ink" style="${FONT}background:#f5f5f7;border-radius:16px;padding:18px 20px;color:#1d1d1f;font-size:15px;line-height:1.65;white-space:pre-wrap;">${text}</div>`;

const heading = (text) => `<h1 class="ink" style="${FONT}color:#1d1d1f;font-size:30px;line-height:1.15;font-weight:600;letter-spacing:-.02em;margin:0 0 10px;">${text}</h1>`;

// Aviso para Vyntra.
export function notifyEmail(e, { isOrbix, fecha, replyHref }) {
  const row = (label, value) => value ? `<tr>
    <td valign="top" class="mute line" style="${FONT}color:#86868b;font-size:13px;padding:14px 16px 14px 0;border-top:1px solid #e8e8ed;width:100px;">${label}</td>
    <td class="ink line" style="${FONT}color:#1d1d1f;font-size:15px;padding:14px 0;border-top:1px solid #e8e8ed;word-break:break-word;">${value}</td></tr>` : "";
  return shell({
    preheader: `${e.firstname} ${e.lastname} · ${e.service}`,
    tag: isOrbix ? "Orbix · Solicitud de demo" : "Nuevo contacto web",
    body: `
      ${heading(isOrbix ? "Nueva solicitud de demo" : "Nuevo mensaje")}
      <div class="mute" style="${FONT}color:#86868b;font-size:14px;margin-bottom:28px;">${fecha}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        ${row("Nombre", `<strong style="font-weight:600;">${e.firstname} ${e.lastname}</strong>`)}
        ${row("Correo", `<a href="mailto:${e.email}" style="color:${ACCENT};text-decoration:none;">${e.email}</a>`)}
        ${row("Teléfono", e.phone)}
        ${row(isOrbix ? "Interés" : "Servicio", e.service)}
        ${row("Presupuesto", e.budget)}
        ${row("Plazo", e.timeline)}
      </table>
      ${message("Mensaje", e.message)}
      <div style="padding-top:32px;">${button(replyHref, `Responder a ${e.firstname}`)}</div>`,
    footer: "Enviado desde el formulario de vyntraorbit.com",
  });
}

// Confirmación para quien escribió. messageShort ya viene recortado y escapado.
export function confirmEmail(e, { isOrbix, messageShort }) {
  return shell({
    preheader: "Te respondemos en menos de 24 horas.",
    tag: isOrbix ? "Orbix by Vyntra Orbit" : "Vyntra Orbit",
    body: `
      ${heading(`Gracias, ${e.firstname}.`)}
      <p class="mute" style="${FONT}color:#6e6e73;font-size:17px;line-height:1.5;margin:0 0 30px;">
        Recibimos tu ${isOrbix ? "solicitud de demo de Orbix" : "mensaje"}. Te respondemos en menos de 24 horas${isOrbix ? " para coordinar el día y la hora." : " con una propuesta clara."}
      </p>
      ${message("Tu mensaje", messageShort)}
      <div style="padding-top:32px;">${isOrbix ? button("https://orbix.vyntraorbit.com", "Volver a ver la demo") : button(`${SITE}/work`, "Ver nuestros trabajos")}</div>`,
    footer: `<a href="https://wa.me/573177686358" style="color:${ACCENT};text-decoration:none;">WhatsApp +57 317 768 6358</a> &nbsp;·&nbsp; <a href="${SITE}" style="color:${ACCENT};text-decoration:none;">vyntraorbit.com</a><br>Si este correo llegó a Spam, márcalo como «No es spam» para recibir nuestras respuestas.<br>Si no solicitaste este correo, puedes ignorarlo.`,
  });
}

// Versión en texto plano: sin ella, Gmail desconfía más del correo. Recibe los campos SIN escapar.
export function notifyText(r, { isOrbix, fecha }) {
  const line = (k, v) => (v ? `${k}: ${v}\n` : "");
  return `${isOrbix ? "Nueva solicitud de demo de Orbix" : "Nuevo mensaje desde vyntraorbit.com"}\n${fecha}\n\n` +
    line("Nombre", `${r.firstname} ${r.lastname}`) + line("Correo", r.email) + line("Teléfono", r.phone) +
    line(isOrbix ? "Interés" : "Servicio", r.service) + line("Presupuesto", r.budget) + line("Plazo", r.timeline) +
    `\nMensaje:\n${r.message}\n\nResponde a este correo para escribirle a ${r.firstname}.`;
}

export function confirmText(r, { isOrbix }) {
  return `Gracias, ${r.firstname}.\n\nRecibimos tu ${isOrbix ? "solicitud de demo de Orbix" : "mensaje"}. Te respondemos en menos de 24 horas.\n\n` +
    `Tu mensaje:\n${r.message.slice(0, 300)}${r.message.length > 300 ? "..." : ""}\n\n` +
    `WhatsApp +57 317 768 6358 · vyntraorbit.com\nSi este correo llegó a Spam, márcalo como "No es spam" para recibir nuestras respuestas.`;
}
