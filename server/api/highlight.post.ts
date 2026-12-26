import { highlightCode } from "../utils/shiki";

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    code?: string;
    language?: string;
    filename?: string;
  }>(event);

  const code = typeof body?.code === "string" ? body.code : "";
  if (!code) {
    throw createError({ statusCode: 400, statusMessage: "Missing code" });
  }
  if (code.length > 40_000) {
    throw createError({ statusCode: 413, statusMessage: "Code too large" });
  }

  const html = await highlightCode(code, body.language, body.filename);
  return { html };
});
