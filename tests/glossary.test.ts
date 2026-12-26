import { describe, expect, test } from "bun:test";
import { getGuide } from "../data/guides";
import { tokenizeGlossary } from "../lib/glossary";

const terms = [
  { term: "Usenet", definition: "Dosya agi." },
  { term: "NZB", definition: "Liste dosyasi." },
  { term: "NZBGet", definition: "Indirme uygulamasi." },
  { term: "Docker Compose", definition: "Coklu konteyner araci." },
  { term: "Hardlink", definition: "Ayni dosyaya ikinci ad.", aliases: ["Hardlinks"] },
];

describe("glossary tokenization", () => {
  test("highlights known terms and keeps surrounding text", () => {
    const tokens = tokenizeGlossary("Once Usenet, sonra NZB gelir.", terms);
    expect(tokens).toEqual([
      { type: "text", value: "Once " },
      { type: "term", value: "Usenet", term: "Usenet", definition: "Dosya agi." },
      { type: "text", value: ", sonra " },
      { type: "term", value: "NZB", term: "NZB", definition: "Liste dosyasi." },
      { type: "text", value: " gelir." },
    ]);
  });

  test("prefers the longest term so NZB does not steal NZBGet", () => {
    const tokens = tokenizeGlossary("NZBGet NZB dosyasini alir.", terms);
    expect(tokens[0]).toEqual({
      type: "term",
      value: "NZBGet",
      term: "NZBGet",
      definition: "Indirme uygulamasi.",
    });
    expect(tokens.some((token) => token.type === "term" && token.value === "NZB")).toBe(
      true,
    );
  });

  test("matches multi-word terms and aliases", () => {
    const tokens = tokenizeGlossary(
      "Docker Compose ile Hardlinks acik olsun.",
      terms,
    );
    expect(tokens.filter((token) => token.type === "term").map((token) => token.value)).toEqual([
      "Docker Compose",
      "Hardlinks",
    ]);
  });

  test("does not match inside a longer word", () => {
    const tokens = tokenizeGlossary("Usenetci degil.", terms);
    expect(tokens).toEqual([{ type: "text", value: "Usenetci degil." }]);
  });

  test("teslamate glossary covers the required beginner terms", () => {
    const guide = getGuide("teslamate");
    const names = guide?.glossary?.map((item) => item.term) ?? [];
    expect(names).toEqual([
      "PostgreSQL",
      "Grafana",
      "MQTT",
      "VPS",
      "Tailscale",
      "Docker Compose",
      "Refresh Token",
      "Ters Vekil",
    ]);
    for (const item of guide?.glossary ?? []) {
      expect(item.definition.length).toBeGreaterThan(20);
    }
  });

  test("home assistant glossary covers the required beginner terms", () => {
    const guide = getGuide("home-assistant");
    const names = guide?.glossary?.map((item) => item.term) ?? [];
    expect(names).toEqual([
      "HAOS",
      "Zigbee",
      "Matter",
      "MQTT",
      "Otomasyon",
      "Add-on",
      "HACS",
      "Tailscale",
    ]);
    for (const item of guide?.glossary ?? []) {
      expect(item.definition.length).toBeGreaterThan(20);
    }
  });
});
