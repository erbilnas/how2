const EM_DASH = "\u2014";
const EN_DASH = "\u2013";

const IPV4 =
  /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;

const LOOPBACK_IPV4 = "127.0.0.1";

const PERSONAL_HOST =
  /\b(?:jellyfin|sonarr|radarr|nzbget|prowlarr|ombi|jellyseerr|bazarr|coolify|teslamate|grafana|homeassistant|home-assistant|home)\.erbilnas\.com\b/i;

const SECRET_ASSIGNMENT =
  /\b(?:api[_-]?key|password|passwd|secret|token)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{8,}/i;

const PRIVATE_KEY = /-----BEGIN [A-Z ]*PRIVATE KEY-----/;

export interface HygieneHit {
  rule: string;
  excerpt: string;
}

export function findDashHits(text: string): HygieneHit[] {
  const hits: HygieneHit[] = [];
  if (text.includes(EM_DASH)) {
    hits.push({ rule: "em-dash", excerpt: excerptAround(text, EM_DASH) });
  }
  if (text.includes(EN_DASH)) {
    hits.push({ rule: "en-dash", excerpt: excerptAround(text, EN_DASH) });
  }
  return hits;
}

export function findSecretHits(text: string): HygieneHit[] {
  const hits: HygieneHit[] = [];
  for (const match of text.matchAll(IPV4)) {
    if (match[0] !== LOOPBACK_IPV4) {
      hits.push({ rule: "ipv4", excerpt: match[0] });
    }
  }
  const host = text.match(PERSONAL_HOST);
  if (host) hits.push({ rule: "personal-host", excerpt: host[0] });
  const secretRe = new RegExp(SECRET_ASSIGNMENT.source, "gi");
  for (const match of text.matchAll(secretRe)) {
    if (!isDocumentedPlaceholder(match[0])) {
      hits.push({ rule: "secret-assignment", excerpt: match[0] });
    }
  }
  if (PRIVATE_KEY.test(text)) {
    hits.push({ rule: "private-key", excerpt: "PRIVATE KEY" });
  }
  return hits;
}

function isDocumentedPlaceholder(assignment: string): boolean {
  const value = assignment.split(/[:=]/).slice(1).join(":").trim().replace(/^['"]/, "");
  return value.startsWith("CHANGE_ME");
}

function excerptAround(text: string, needle: string): string {
  const index = text.indexOf(needle);
  const start = Math.max(0, index - 24);
  const end = Math.min(text.length, index + needle.length + 24);
  return text.slice(start, end).replaceAll("\n", " ");
}
