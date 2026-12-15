import nodemailer from "nodemailer";
import { findProfanity, PROFANITY_MESSAGE } from "@/lib/clean";

// La landing de Orbix (orbix.vyntraorbit.com) envía su popup de demo a esta misma ruta.
const ALLOWED_ORIGINS = ["https://orbix.vyntraorbit.com", "http://localhost:4128"];
const cors = (req) => {
  const origin = req.headers.get("origin");
  return ALLOWED_ORIGINS.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" }
    : {};
};
const esc = (v = "") => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isEmail = (s = "") => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s).trim());
const LIMITS = { firstname: 80, lastname: 80, email: 120, phone: 20, service: 300, budget: 60, timeline: 60, message: 2000 };

export function OPTIONS(req) {
  return new Response(null, { status: 204, headers: cors(req) });
}

export async function POST(req) {
  const headers = cors(req);
  const reply = (body, status = 200) => Response.json(body, { status, headers });
  try {
    const body = await req.json();
    // Trampa para bots: el campo "website" es invisible para personas.
    if (body.website) return reply({ ok: true });

    const isOrbix = body.source === "orbix";
    const lang = body.lang === "en" ? "en" : "es";
    const raw = {};
    for (const k of Object.keys(LIMITS)) raw[k] = typeof body[k] === "string" ? body[k].trim().slice(0, LIMITS[k]) : "";
    const { firstname, lastname, email, phone, service, budget, timeline, message } = raw;

    if (!firstname || !lastname || !isEmail(email) || message.length < 5) {
      return reply({ ok: false, error: lang === "en" ? "Missing fields" : "Faltan campos obligatorios" }, 400);
    }
    if (findProfanity(firstname, lastname, service, message)) {
      return reply({ ok: false, error: PROFANITY_MESSAGE[lang] }, 422);
    }
    // Desde aquí todo va escapado para no inyectar HTML en los correos.
    const e = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, esc(v)]));

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error("Missing EMAIL_USER or EMAIL_PASS");
      return reply({ ok: false, error: "Email service not configured" }, 500);
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const destino = process.env.EMAIL_TO || process.env.EMAIL_USER;
    const fecha   = new Date().toLocaleString("es-CO", { timeZone:"America/Bogota" });

    await Promise.all([

      // 1. Notificación a Mauricio
      transporter.sendMail({
        from:    `"Vyntra Orbit Contact" <${process.env.EMAIL_USER}>`,
        to:      destino,
        replyTo: email,
        subject: `${isOrbix ? "[Orbix] Demo" : "[Portfolio]"} ${firstname} ${lastname}${service ? ` — ${service}` : ""}`,
        headers: { "X-Priority":"1", "X-Mailer":"Vyntra Orbit Portfolio" },
        html: `
          <!DOCTYPE html>
          <html><head><meta charset="utf-8"></head>
          <body style="margin:0;padding:0;background:#08070C;font-family:monospace;">
            <div style="max-width:600px;margin:0 auto;padding:32px 24px;">
              <div style="border-bottom:1px solid #1a1a30;padding-bottom:20px;margin-bottom:24px;">
                <h2 style="color:#8B5CF6;margin:0 0 4px;font-size:18px;">📬 ${isOrbix ? "Nueva solicitud de demo de Orbix" : "Nuevo contacto desde el portfolio"}</h2>
                <p style="color:#555;margin:0;font-size:12px;">${fecha}</p>
              </div>
              <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
                <tr><td style="padding:8px 0;color:#666;font-size:12px;width:140px;">NOMBRE</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;font-weight:600;">${e.firstname} ${e.lastname}</td></tr>
                <tr><td style="padding:8px 0;color:#666;font-size:12px;">EMAIL</td><td style="padding:8px 0;font-size:14px;"><a href="mailto:${e.email}" style="color:#8B5CF6;text-decoration:none;">${e.email}</a></td></tr>
                ${phone ? `<tr><td style="padding:8px 0;color:#666;font-size:12px;">TELÉFONO</td><td style="padding:8px 0;color:#e8e8f0;font-size:14px;">${e.phone}</td></tr>` : ""}
                ${service ? `<tr><td style="padding:8px 0;color:#666;font-size:12px;">SERVICIO</td><td style="padding:8px 0;"><span style="background:rgba(139,92,246,0.15);color:#8B5CF6;padding:3px 10px;border-radius:100px;font-size:12px;border:1px solid rgba(139,92,246,0.3);">${e.service}</span></td></tr>` : ""}
                ${budget ? `<tr><td style="padding:8px 0;color:#666;font-size:12px;">PRESUPUESTO</td><td style="padding:8px 0;color:#00ff88;font-size:14px;font-weight:600;">${e.budget}</td></tr>` : ""}
                ${timeline ? `<tr><td style="padding:8px 0;color:#666;font-size:12px;">PLAZO</td><td style="padding:8px 0;color:#00D4FF;font-size:14px;">${e.timeline}</td></tr>` : ""}
              </table>
              <div style="margin-bottom:24px;">
                <p style="color:#666;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 8px;">MENSAJE</p>
                <div style="background:#111120;border:1px solid #1a1a30;border-radius:8px;padding:16px;color:#e8e8f0;font-size:14px;line-height:1.7;white-space:pre-wrap;">${e.message}</div>
              </div>
              <div style="text-align:center;padding-top:20px;border-top:1px solid #1a1a30;">
                <a href="mailto:${encodeURIComponent(email)}?subject=Re:${service ? ` ${encodeURIComponent(service)}` : ""} — Vyntra Orbit"
                  style="display:inline-block;background:linear-gradient(135deg,#6C63FF,#5a52e0);color:white;padding:11px 28px;border-radius:6px;text-decoration:none;font-size:13px;letter-spacing:0.1em;">
                  Responder a ${e.firstname} →
                </a>
              </div>
              <p style="color:#2a2a2a;font-size:11px;text-align:center;margin-top:20px;">Vyntra Orbit Portfolio · vyntra-orbit-portfolio.vercel.app</p>
            </div>
          </body></html>
        `,
      }),

      // 2. Confirmación al cliente
      transporter.sendMail({
        from:    `"Vyntra Orbit" <${process.env.EMAIL_USER}>`,
        to:      email,
        subject: isOrbix ? "Recibimos tu solicitud de demo — Orbix by Vyntra Orbit" : `Recibimos tu mensaje — Vyntra Orbit`,
        headers: { "X-Priority":"3", "X-Mailer":"Vyntra Orbit Portfolio" },
        html: `
          <!DOCTYPE html>
          <html><head><meta charset="utf-8"></head>
          <body style="margin:0;padding:0;background:#08070C;font-family:monospace;">
            <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
              <div style="text-align:center;margin-bottom:32px;">
                <h1 style="color:#8B5CF6;font-size:22px;margin:0 0 6px;">Vyntra Orbit</h1>
                <p style="color:#555;font-size:11px;margin:0;letter-spacing:0.15em;text-transform:uppercase;">Digital Development Studio</p>
              </div>
              <div style="background:#111120;border:1px solid #1a1a30;border-radius:10px;padding:28px;">
                <h2 style="color:#e8e8f0;font-size:18px;margin:0 0 12px;">Hola, ${e.firstname} 👋</h2>
                <p style="color:#888;font-size:14px;line-height:1.7;margin:0 0 20px;">
                  Recibimos tu ${isOrbix ? "solicitud de demo de Orbix" : "mensaje"}${service && !isOrbix ? ` sobre <strong style="color:#8B5CF6;">${e.service}</strong>` : ""}.<br>
                  Te respondemos en menos de <strong style="color:#e8e8f0;">24 horas</strong> con una propuesta clara.
                </p>
                <div style="background:#0c0c18;border-radius:6px;padding:14px;border-left:3px solid #8B5CF6;">
                  <p style="color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 6px;">Tu mensaje</p>
                  <p style="color:#aaa;font-size:13px;line-height:1.6;margin:0;white-space:pre-wrap;">${esc(message.slice(0,300))}${message.length>300?"...":""}</p>
                </div>
              </div>
              <div style="text-align:center;margin-top:24px;">
                <a href="https://vyntra-orbit-portfolio.vercel.app/work" style="color:#8B5CF6;font-size:12px;text-decoration:none;font-family:monospace;">
                  Ver nuestros trabajos →
                </a>
              </div>
              <p style="color:#2a2a2a;font-size:11px;text-align:center;margin-top:28px;">Si no solicitaste este correo, ignóralo.</p>
            </div>
          </body></html>
        `,
      }),

    ]);

    return reply({ ok: true });

  } catch (err) {
    console.error("Contact API error:", err);
    return reply({ ok: false, error: "Server error" }, 500);
  }
}