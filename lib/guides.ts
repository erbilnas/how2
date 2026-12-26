import type { ChecklistItem, Guide, GuideBlock, PathId } from "../data/guides/types";

export function blockVisible(block: GuideBlock, pathId: PathId): boolean {
  if (!("pathIds" in block) || !block.pathIds || block.pathIds.length === 0) {
    return true;
  }
  return block.pathIds.includes(pathId);
}

export function itemVisible(item: ChecklistItem, pathId: PathId): boolean {
  if (!item.pathIds || item.pathIds.length === 0) return true;
  return item.pathIds.includes(pathId);
}

export function visibleChecklistItems(guide: Guide, pathId: PathId): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  for (const section of guide.sections) {
    for (const block of section.blocks) {
      if (block.type !== "checklist" || !blockVisible(block, pathId)) continue;
      for (const item of block.items) {
        if (itemVisible(item, pathId)) items.push(item);
      }
    }
  }
  return items;
}

export function sectionChecklistItems(
  guide: Guide,
  sectionId: string,
  pathId: PathId,
): ChecklistItem[] {
  const section = guide.sections.find((entry) => entry.id === sectionId);
  if (!section) return [];
  const items: ChecklistItem[] = [];
  for (const block of section.blocks) {
    if (block.type !== "checklist" || !blockVisible(block, pathId)) continue;
    for (const item of block.items) {
      if (itemVisible(item, pathId)) items.push(item);
    }
  }
  return items;
}

export function collectGuideText(guide: Guide): string {
  const chunks: string[] = [
    guide.slug,
    guide.title,
    guide.summary,
    guide.description,
    guide.updatedLabel,
  ];
  for (const path of guide.paths) {
    chunks.push(path.id, path.label);
    for (const row of path.summary) chunks.push(row.label, row.value);
  }
  if (guide.calculator) {
    chunks.push(guide.calculator.usdTrySource);
    for (const tier of guide.calculator.streamingTiers) {
      chunks.push(tier.id, tier.label);
    }
    for (const row of guide.calculator.platforms) {
      chunks.push(row.name, row.cheapest, row.adFree, row.uhd);
    }
  }
  for (const section of guide.sections) {
    chunks.push(section.id, section.title, section.caption ?? "");
    for (const block of section.blocks) {
      switch (block.type) {
        case "prose":
          chunks.push(block.text);
          break;
        case "checklist":
          for (const item of block.items) chunks.push(item.id, item.text);
          break;
        case "code":
          chunks.push(block.code, block.filename ?? "", block.language ?? "");
          break;
        case "table":
          chunks.push(...block.columns, ...block.rows.flat());
          break;
        case "image":
          chunks.push(block.src, block.alt, block.caption);
          break;
        case "glossary":
          for (const item of block.items) chunks.push(item.term, item.definition);
          break;
        case "calculator":
        case "pathSummary":
          break;
        default: {
          const exhaustive: never = block;
          throw new Error(`Unhandled block: ${JSON.stringify(exhaustive)}`);
        }
      }
    }
  }
  return chunks.join("\n");
}
