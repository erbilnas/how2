export type PathId = string;

export interface GuidePath {
  id: PathId;
  label: string;
  monthlyUsd: number;
  setupMinutesMin: number;
  setupMinutesMax: number;
  summary: { label: string; value: string }[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  pathIds?: PathId[];
}

export interface StreamingTier {
  id: string;
  label: string;
  monthlyTry: number;
}

export interface StreamingPlatformRow {
  name: string;
  cheapest: string;
  adFree: string;
  uhd: string;
}

export interface GuideCalculator {
  defaultUsdTry: number;
  infuseMonthlyTry: number;
  usdTrySource: string;
  streamingTiers: StreamingTier[];
  platforms: StreamingPlatformRow[];
}

export type GuideBlock =
  | { type: "prose"; text: string; pathIds?: PathId[] }
  | { type: "checklist"; items: ChecklistItem[] }
  | {
      type: "code";
      code: string;
      filename?: string;
      language?: string;
      pathIds?: PathId[];
    }
  | { type: "table"; columns: string[]; rows: string[][]; pathIds?: PathId[] }
  | {
      type: "image";
      src: string;
      alt: string;
      caption: string;
      width: number;
      height: number;
    }
  | { type: "glossary"; items: { term: string; definition: string }[] }
  | { type: "calculator" }
  | { type: "pathSummary" };

export interface GuideSection {
  id: string;
  title: string;
  caption?: string;
  blocks: GuideBlock[];
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  description: string;
  updatedLabel: string;
  paths: GuidePath[];
  defaultPathId: PathId;
  calculator?: GuideCalculator;
  sections: GuideSection[];
}

export interface UpcomingGuide {
  slug: string;
  title: string;
  summary: string;
}
