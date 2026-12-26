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

function flowNodes(slug: string) {
  const guide = getGuide(slug);
  const flow = guide?.sections
    .flatMap((section) => section.blocks)
    .find((block) => block.type === "flow");
  expect(flow?.type).toBe("flow");
  if (!flow || flow.type !== "flow") return [];
  return flow.nodes;
}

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
    const flow = flowNodes("jellyfin-nzb");
    expect(flow.map((node) => node.title)).toEqual([
      "Ombi",
      "Radarr / Sonarr",
      "Prowlarr & NZBGeek",
      "NZBGet",
      "Kütüphane",
      "Jellyfin",
      "Infuse",
    ]);
    expect(flow[4]?.badge).toContain("Bazarr");
    expect(initialFlowSelection(flow)).toBe(flow[0]?.id);
  });

  test("teslamate guide defines the interactive flow nodes", () => {
    const flow = flowNodes("teslamate");
    expect(flow.map((node) => node.title)).toEqual([
      "Tesla Hesabı",
      "TeslaMate",
      "PostgreSQL",
      "Grafana",
      "Tarayıcı / Mobil",
      "MQTT / Home Assistant",
    ]);
    expect(flow[5]?.badge).toContain("İsteğe bağlı");
    for (const node of flow) {
      expect(node.explanation.length).toBeGreaterThan(20);
    }
  });

  test("home assistant guide defines the interactive flow nodes", () => {
    const flow = flowNodes("home-assistant");
    expect(flow.map((node) => node.title)).toEqual([
      "Akıllı Cihazlar",
      "Yerel Ağ & Koordinatör",
      "Home Assistant",
      "Otomasyonlar",
      "Telefon & Kontrol Paneli",
      "Uzaktan Erişim",
    ]);
    expect(flow[0]?.badge).toContain("Zigbee");
    expect(flow[5]?.badge).toContain("Tailscale");
    for (const node of flow) {
      expect(node.explanation.length).toBeGreaterThan(20);
    }
  });
});
