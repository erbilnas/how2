import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { guides, upcomingGuides } from "../data/guides";
import { collectGuideText } from "../lib/guides";
import { findDashHits, findSecretHits } from "../lib/content-hygiene";

const roots = ["data", "app", "lib"];

async function walk(dir: string, out: string[] = []): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (/\.(ts|vue|css|md)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const failures: string[] = [];

for (const guide of guides) {
  const text = collectGuideText(guide);
  for (const hit of findDashHits(text)) {
    failures.push(`${guide.slug}: ${hit.rule}: ${hit.excerpt}`);
  }
  for (const hit of findSecretHits(text)) {
    failures.push(`${guide.slug}: ${hit.rule}: ${hit.excerpt}`);
  }
}

for (const upcoming of upcomingGuides) {
  const text = `${upcoming.slug}\n${upcoming.title}\n${upcoming.summary}`;
  for (const hit of findDashHits(text)) {
    failures.push(`upcoming ${upcoming.slug}: ${hit.rule}: ${hit.excerpt}`);
  }
}

for (const root of roots) {
  const files = await walk(root);
  for (const file of files) {
    const text = await readFile(file, "utf8");
    for (const hit of findDashHits(text)) {
      failures.push(`${file}: ${hit.rule}: ${hit.excerpt}`);
    }
    for (const hit of findSecretHits(text)) {
      failures.push(`${file}: ${hit.rule}: ${hit.excerpt}`);
    }
  }
}

if (failures.length) {
  console.error("Content hygiene failed:");
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}

console.log("ok: no em/en dashes or secret/PII patterns in guide content");
