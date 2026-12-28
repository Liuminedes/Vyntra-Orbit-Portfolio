import "./globals.css";
import Script from "next/script";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import CustomCursor from "@/components/CustomCursor";
import { LangProvider } from "@/lib/LangContext";
import NoiseOverlay from "@/components/NoiseOverlay";

const BASE_URL = "https://vyntraorbit.com";
const TITLE = "Vyntra Orbit | Software, CRM con IA para WhatsApp y páginas web para negocios en Colombia y Latinoamérica";
const DESCRIPTION =
  "Software e IA para que tu negocio venda más: Orbix, CRM con agente de IA que responde en WhatsApp, Instagram y Messenger; sistemas para concesionarios, inventario y páginas web. Colombia y Latinoamérica. Diagnóstico gratis.";

export const metadata = {
  metadataBase: new URL(BASE_URL),

  verification: {
    google: "PtgzjtRCvPrhhJasmF1Q4LzFAGJQyaCZ2lddpB-7Eh8",
  },

  title: {
    default: TITLE,
    template: "%s | Vyntra Orbit",
  },
  description: DESCRIPTION,

  keywords: [
    "Vyntra Orbit",
    "CRM con IA para WhatsApp",
    "chatbot de WhatsApp para negocios",
    "agente de IA para WhatsApp Colombia",
    "software para clínicas",
    "CRM para concesionarios",
    "software de comisiones para concesionarios",
    "agencia de desarrollo de software Colombia",
    "desarrollo de software a la medida Colombia",
    "diseño de páginas web para negocios",
    "CRM con IA Latinoamérica",
    "automatización de WhatsApp",
    "Orbix",
  ],

  authors: [{ name: "Mauricio Rodríguez", url: BASE_URL }],
  creator: "Vyntra Orbit",
  publisher: "Vyntra Orbit",
  category: "technology",

  /* Open Graph: la tarjeta que sale al compartir el link (la imagen la genera app/opengraph-image.jsx) */
  openGraph: {
    type: "website",
    locale: "es_CO",
    alternateLocale: "en_US",
    url: BASE_URL,
    siteName: "Vyntra Orbit",
    title: TITLE,
    description: DESCRIPTION,
  },

  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: "@vyntra_orbit",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  alternates: {
    canonical: "/",
  },
};

// Datos estructurados: qué es el negocio, dónde está y qué vende (Google los usa para entender el sitio).
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${BASE_URL}/#negocio`,
      name: "Vyntra Orbit",
      description: DESCRIPTION,
      url: BASE_URL,
      logo: `${BASE_URL}/assets/vyntra-icon.png`,
      image: `${BASE_URL}/opengraph-image`,
      telephone: "+57 317 768 6358",
      email: "liu.galax.dev.ops@gmail.com",
      priceRange: "$$",
      founder: { "@type": "Person", name: "Mauricio Rodríguez", jobTitle: "Fundador" },
      address: { "@type": "PostalAddress", addressCountry: "CO" },
      areaServed: ["Colombia", "México", "Perú", "Chile", "Ecuador", "Argentina", "Panamá", "Costa Rica", "Guatemala", "República Dominicana", "España"].map((name) => ({ "@type": "Country", name })),
      sameAs: [
        "https://www.instagram.com/vyntra_orbit/",
        "https://github.com/Liuminedes",
        "https://www.linkedin.com/in/mauricio-rodriguez-lemos-78a33b268/",
      ],
      knowsAbout: ["CRM", "Inteligencia artificial", "WhatsApp Business", "Desarrollo de software", "Páginas web"],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Productos y servicios",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "SoftwareApplication", name: "Orbix", applicationCategory: "BusinessApplication", url: "https://orbix.vyntraorbit.com", description: "CRM con agente de IA que responde en WhatsApp, Instagram y Messenger, agenda citas y envía links de pago." } },
          { "@type": "Offer", itemOffered: { "@type": "SoftwareApplication", name: "Revvo", applicationCategory: "BusinessApplication", url: "https://revvo.vyntraorbit.com", description: "Catálogo web de vehículos y CRM de interesados para concesionarios." } },
          { "@type": "Offer", itemOffered: { "@type": "SoftwareApplication", name: "SyncDealer", applicationCategory: "BusinessApplication", description: "Comisiones y nómina de asesores para concesionarios multimarca." } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Desarrollo de software a la medida" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Diseño de páginas web y tiendas en línea" } },
        ],
      },
    },
    { "@type": "WebSite", "@id": `${BASE_URL}/#sitio`, url: BASE_URL, name: "Vyntra Orbit", inLanguage: "es-CO", publisher: { "@id": `${BASE_URL}/#negocio` } },
  ],
};

export default function RootLayout({ children }) {
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="es">
      <head>
        {/* Meta Pixel — activo solo si NEXT_PUBLIC_META_PIXEL_ID está definido en Vercel */}
        {metaPixelId && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}

        {/* Google tag (GA4) — activo solo si NEXT_PUBLIC_GA_ID está definido en Vercel */}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="google-tag" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}

        {/* Schema.org JSON-LD — le dice a Google exactamente qué eres */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(JSON_LD),
          }}
        />
      </head>
      <body suppressHydrationWarning style={{ paddingTop: "clamp(56px, 5vw, 88px)" }}>
        {metaPixelId && (
          <noscript>
            <img
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              alt=""
            />
          </noscript>
        )}
        <NoiseOverlay />
        <LangProvider>
          <ScrollProgressBar />
          <CustomCursor />
          <Header />
          <main>
            {children}
          </main>
          <Footer />
          <WhatsAppFloat />
        </LangProvider>
      </body>
    </html>
  );
}
