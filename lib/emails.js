// Plantillas de correo del formulario. Reciben los campos YA escapados (ver route.js).
// Tablas y estilos en línea: es lo que respetan Gmail y Outlook.

const SITE = "https://vyntraorbit.com";
const SANS = "font-family:Inter,'Segoe UI',Helvetica,Arial,sans-serif;";
const MONO = "font-family:'DM Mono','SFMono-Regular',Consolas,monospace;";
const LABEL = `${MONO}color:#C4B5FD;font-size:11px;letter-spacing:.14em;text-transform:uppercase;`;

const button = (href, text) =>
  `<a href="${href}" style="${SANS}display:inline-block;background:#6C63FF;background-image:linear-gradient(135deg,#6C63FF,#5a52e0);color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:13px 30px;border-radius:100px;">${text}</a>`;

const shell = ({ preheader, tag, body, footer }) => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"></head>
<body style="margin:0;padding:0;background:#08070C;">
  <div style="display:none;max-height:0;overflow:hidden;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#08070C"><tr><td align="center" style="padding:32px 14px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;">
      <tr><td align="center" style="padding-bottom:22px;">
        <img src="${SITE}/assets/vyntra-icon.png" width="56" height="56" alt="Vyntra Orbit" style="display:block;border:0;">
        <div style="${SANS}color:#E8E8F0;font-size:19px;font-weight:700;letter-spacing:-.01em;margin-top:12px;">Vyntra Orbit</div>
        <div style="${LABEL}margin-top:4px;">${tag}</div>
      </td></tr>
      <tr><td bgcolor="#0c0c18" style="background:#0c0c18;border:1px solid #2a2147;border-radius:24px;overflow:hidden;">
        <div style="height:4px;background:#8B5CF6;background-image:linear-gradient(90deg,#6C63FF,#8B5CF6,#00D4FF);font-size:0;line-height:0;">&nbsp;</div>
        <div style="padding:30px 28px;">${body}</div>
      </td></tr>
      <tr><td align="center" style="${SANS}color:#6d6b7d;font-size:12px;line-height:1.7;padding-top:22px;">${footer}</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

const message = (title, text) => `
  <div style="${LABEL}margin:0 0 8px;">${title}</div>
  <div style="${SANS}background:#13121f;border-left:3px solid #8B5CF6;border-radius:12px;padding:16px 18px;color:#E8E8F0;font-size:14px;line-height:1.7;white-space:pre-wrap;">${text}</div>`;

// Aviso para Vyntra.
export function notifyEmail(e, { isOrbix, fecha, replyHref }) {
  const row = (label, value) => value ? `<tr>
    <td valign="top" style="${LABEL}padding:11px 14px 11px 0;border-bottom:1px solid #1d1b2e;width:118px;">${label}</td>
    <td style="${SANS}color:#E8E8F0;font-size:14px;padding:11px 0;border-bottom:1px solid #1d1b2e;word-break:break-word;">${value}</td></tr>` : "";
  return shell({
    preheader: `${e.firstname} ${e.lastname} · ${e.service}`,
    tag: isOrbix ? "Orbix · Solicitud de demo" : "Nuevo contacto web",
    body: `
      <h1 style="${SANS}color:#ffffff;font-size:21px;margin:0 0 4px;">${isOrbix ? "Nueva solicitud de demo" : "Nuevo mensaje"}</h1>
      <div style="${SANS}color:#8a8899;font-size:13px;margin-bottom:18px;">${fecha}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
        ${row("Nombre", `<strong>${e.firstname} ${e.lastname}</strong>`)}
        ${row("Correo", `<a href="mailto:${e.email}" style="color:#C4B5FD;text-decoration:none;">${e.email}</a>`)}
        ${row("Teléfono", e.phone)}
        ${row(isOrbix ? "Interés" : "Servicio", e.service)}
        ${row("Presupuesto", e.budget)}
        ${row("Plazo", e.timeline)}
      </table>
      ${message("Mensaje", e.message)}
      <div style="text-align:center;padding-top:26px;">${button(replyHref, `Responder a ${e.firstname}`)}</div>`,
    footer: "Enviado desde el formulario de vyntraorbit.com",
  });
}

// Confirmación para quien escribió. messageShort ya viene recortado y escapado.
export function confirmEmail(e, { isOrbix, messageShort }) {
  return shell({
    preheader: "Te respondemos en menos de 24 horas.",
    tag: isOrbix ? "Orbix by Vyntra Orbit" : "Estudio de desarrollo digital",
    body: `
      <h1 style="${SANS}color:#ffffff;font-size:21px;margin:0 0 12px;">Hola, ${e.firstname}</h1>
      <p style="${SANS}color:#b7b5c6;font-size:15px;line-height:1.7;margin:0 0 22px;">
        Recibimos tu ${isOrbix ? "solicitud de demo de Orbix" : "mensaje"}. Te respondemos en menos de <strong style="color:#ffffff;">24 horas</strong>${isOrbix ? " para coordinar el día y la hora." : " con una propuesta clara."}
      </p>
      ${message("Tu mensaje", messageShort)}
      <div style="text-align:center;padding-top:26px;">${isOrbix ? button("https://orbix.vyntraorbit.com", "Volver a ver la demo") : button(`${SITE}/work`, "Ver nuestros trabajos")}</div>`,
    footer: `<a href="https://wa.me/573177686358" style="color:#C4B5FD;text-decoration:none;">WhatsApp +57 317 768 6358</a> · <a href="${SITE}" style="color:#C4B5FD;text-decoration:none;">vyntraorbit.com</a><br>Si no solicitaste este correo, puedes ignorarlo.`,
  });
}
