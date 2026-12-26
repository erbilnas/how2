export const HIGHLIGHT_LANGUAGES = [
  "yaml",
  "bash",
  "ini",
  "json",
  "plaintext",
] as const;

export type HighlightLanguage = (typeof HIGHLIGHT_LANGUAGES)[number];

const LANGUAGE_ALIASES: Record<string, HighlightLanguage> = {
  yaml: "yaml",
  yml: "yaml",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  ini: "ini",
  json: "json",
  text: "plaintext",
  txt: "plaintext",
  plaintext: "plaintext",
  plain: "plaintext",
};

export function normalizeCodeLanguage(
  language?: string,
  filename?: string,
): HighlightLanguage {
  const fromLanguage = language?.trim().toLowerCase();
  if (fromLanguage && LANGUAGE_ALIASES[fromLanguage]) {
    return LANGUAGE_ALIASES[fromLanguage];
  }

  const ext = filename?.split(".").pop()?.toLowerCase();
  if (ext && LANGUAGE_ALIASES[ext]) return LANGUAGE_ALIASES[ext];
  if (filename?.includes("docker-compose")) return "yaml";
  return "plaintext";
}

export function shikiLanguage(language: HighlightLanguage): string {
  return language === "plaintext" ? "text" : language;
}

export function contentKey(value: string): string {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}
