export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/quoter", "/propuesta", "/api/"] },
    sitemap: "https://vyntraorbit.com/sitemap.xml",
    host: "https://vyntraorbit.com",
  };
}
