import { describe, expect, test } from "bun:test";
import { getGuide } from "../data/guides";
import {
  flowNodeById,
  flowNodeIndex,
  initialFlowSelection,
  selectFlowNode,
} from "../lib/flow";

const nodes = [
  { id: "ombi", title: "Ombi", explanation: "Istek." },
  { id: "jellyfin", title: "Jellyfin", explanation: "Kutuphane." },
];

describe("flow diagram helpers", () => {
  test("selects the first node by default", () => {
    expect(initialFlowSelection(nodes)).toBe("ombi");
    expect(initialFlowSelection([])).toBeNull();
  });

  test("falls back to the first node when the id is unknown", () => {
    expect(selectFlowNode(nodes, "missing")?.id).toBe("ombi");
    expect(flowNodeById(nodes, "jellyfin")?.title).toBe("Jellyfin");
    expect(flowNodeIndex(nodes, "jellyfin")).toBe(1);
  });

  test("jellyfin guide defines the seven interactive flow nodes", () => {
    const guide = getGuide("jellyfin-nzb");
    const flow = guide?.sections
      .flatMap((section) => section.blocks)
      .find((block) => block.type === "flow");
    expect(flow?.type).toBe("flow");
    if (!flow || flow.type !== "flow") return;
    expect(flow.nodes.map((node) => node.title)).toEqual([
      "Ombi",
      "Radarr / Sonarr",
      "Prowlarr & NZBGeek",
      "NZBGet",
      "Kütüphane",
      "Jellyfin",
      "Infuse",
    ]);
    expect(flow.nodes[4]?.badge).toContain("Bazarr");
    expect(initialFlowSelection(flow.nodes)).toBe(flow.nodes[0]?.id);
  });
});
