const BASE = "https://vyntraorbit.com";
const PAGES = [["", 1], ["/services", 0.9], ["/work", 0.9], ["/contact", 0.8], ["/resume", 0.6], ["/privacy", 0.3]];

export default function sitemap() {
  return PAGES.map(([path, priority]) => ({ url: `${BASE}${path}`, lastModified: new Date(), changeFrequency: "monthly", priority }));
}
