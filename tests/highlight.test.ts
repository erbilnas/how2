import { describe, expect, test } from "bun:test";
import { contentKey, normalizeCodeLanguage, shikiLanguage } from "../lib/highlight";

describe("highlight helpers", () => {
  test("maps filenames and aliases onto the supported languages", () => {
    expect(normalizeCodeLanguage("yml")).toBe("yaml");
    expect(normalizeCodeLanguage(undefined, "docker-compose.yml")).toBe("yaml");
    expect(normalizeCodeLanguage("shell")).toBe("bash");
    expect(normalizeCodeLanguage(undefined, "nzbget-paths.txt")).toBe("plaintext");
    expect(normalizeCodeLanguage("ini")).toBe("ini");
    expect(normalizeCodeLanguage("json")).toBe("json");
    expect(shikiLanguage("plaintext")).toBe("text");
  });

  test("content keys stay stable for the same code", () => {
    expect(contentKey("docker compose up -d")).toBe(contentKey("docker compose up -d"));
    expect(contentKey("a")).not.toBe(contentKey("b"));
  });
});
