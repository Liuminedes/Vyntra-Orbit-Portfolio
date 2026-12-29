import nodemailer from "nodemailer";
import { findProfanity, PROFANITY_MESSAGE } from "@/lib/clean";
import { confirmEmail, confirmText, notifyEmail, notifyText } from "@/lib/emails";

// Las landings de Orbix y Revvo (*.vyntraorbit.com) envían su popup de demo a esta misma ruta.
const ALLOWED_ORIGINS = ["https://orbix.vyntraorbit.com", "https://revvo.vyntraorbit.com", "https://syncdealer.vyntraorbit.com", "https://emissary.vyntraorbit.com", "http://localhost:4128", "http://localhost:4132", "http://localhost:4133", "http://localhost:4134"];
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
        subject: isOrbix ? `Nueva demo de Orbix: ${firstname} ${lastname}` : `Nuevo contacto: ${firstname} ${lastname}${service ? ` — ${service}` : ""}`,
        text: notifyText(raw, { isOrbix, fecha }),
        html: notifyEmail(e, {
          isOrbix,
          fecha,
          replyHref: `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${service || "tu mensaje"} — Vyntra Orbit`)}`,
        }),
      }),

      // 2. Confirmación al cliente
      transporter.sendMail({
        from:    `"Vyntra Orbit" <${process.env.EMAIL_USER}>`,
        to:      email,
        subject: isOrbix ? "Recibimos tu solicitud de demo — Orbix by Vyntra Orbit" : `Recibimos tu mensaje — Vyntra Orbit`,
        text: confirmText(raw, { isOrbix }),
        html: confirmEmail(e, { isOrbix, messageShort: esc(message.slice(0, 300)) + (message.length > 300 ? "..." : "") }),
      }),

    ]);

    return reply({ ok: true });

  } catch (err) {
    console.error("Contact API error:", err);
    return reply({ ok: false, error: "Server error" }, 500);
  }
}