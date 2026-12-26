import type { GlossaryTerm } from "../data/guides/types";

export type GlossaryToken =
  | { type: "text"; value: string }
  | { type: "term"; value: string; term: string; definition: string };

interface MatchCandidate {
  needle: string;
  term: string;
  definition: string;
}

const WORD_CHAR = /[A-Za-z0-9À-ÿĞÜŞİÖÇğüşıöç]/;

function isWordChar(value: string | undefined): boolean {
  return Boolean(value && WORD_CHAR.test(value));
}

function candidatesFrom(terms: GlossaryTerm[]): MatchCandidate[] {
  const candidates: MatchCandidate[] = [];
  for (const entry of terms) {
    const labels = [entry.term, ...(entry.aliases ?? [])];
    for (const label of labels) {
      const needle = label.trim();
      if (!needle) continue;
      candidates.push({
        needle,
        term: entry.term,
        definition: entry.definition,
      });
    }
  }
  return candidates.sort((a, b) => b.needle.length - a.needle.length);
}

function matchesAt(text: string, index: number, needle: string): boolean {
  const slice = text.slice(index, index + needle.length);
  if (slice.toLocaleLowerCase("tr-TR") !== needle.toLocaleLowerCase("tr-TR")) {
    return false;
  }
  const before = index === 0 ? undefined : text[index - 1];
  const after = text[index + needle.length];
  if (isWordChar(before) || isWordChar(after)) return false;
  return true;
}

export function tokenizeGlossary(
  text: string,
  terms: GlossaryTerm[],
): GlossaryToken[] {
  if (!text) return [];
  if (terms.length === 0) return [{ type: "text", value: text }];

  const candidates = candidatesFrom(terms);
  const tokens: GlossaryToken[] = [];
  let cursor = 0;
  let plainStart = 0;

  while (cursor < text.length) {
    let hit: MatchCandidate | undefined;
    for (const candidate of candidates) {
      if (matchesAt(text, cursor, candidate.needle)) {
        hit = candidate;
        break;
      }
    }
    if (!hit) {
      cursor += 1;
      continue;
    }
    if (cursor > plainStart) {
      tokens.push({ type: "text", value: text.slice(plainStart, cursor) });
    }
    const value = text.slice(cursor, cursor + hit.needle.length);
    tokens.push({
      type: "term",
      value,
      term: hit.term,
      definition: hit.definition,
    });
    cursor += hit.needle.length;
    plainStart = cursor;
  }

  if (plainStart < text.length) {
    tokens.push({ type: "text", value: text.slice(plainStart) });
  }
  return tokens;
}
