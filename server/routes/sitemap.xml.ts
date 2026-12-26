import { guides } from "../../data/guides";

export default defineEventHandler((event) => {
  const siteUrl = useRuntimeConfig().public.siteUrl.replace(/\/$/, "");
  const urls = ["/", ...guides.map((guide) => `/${guide.slug}`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url><loc>${siteUrl}${path === "/" ? "/" : path}</loc></url>`,
  )
  .join("\n")}
</urlset>
`;
  setHeader(event, "content-type", "application/xml; charset=utf-8");
  return body;
});
