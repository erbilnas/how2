import { describe, expect, test } from "bun:test";
import { guides, upcomingGuides } from "../data/guides";
import { collectGuideText } from "../lib/guides";
import { findDashHits, findSecretHits } from "../lib/content-hygiene";

describe("content hygiene", () => {
  test("Turkish guide copy has no em dash or en dash", () => {
    for (const guide of guides) {
      expect(findDashHits(collectGuideText(guide))).toEqual([]);
    }
    for (const item of upcomingGuides) {
      expect(findDashHits(`${item.title} ${item.summary}`)).toEqual([]);
    }
  });

  test("guide copy has no personal hosts, IPs, or secret assignments", () => {
    for (const guide of guides) {
      expect(findSecretHits(collectGuideText(guide))).toEqual([]);
    }
  });

  test("documented CHANGE_ME placeholders are allowed", () => {
    expect(
      findSecretHits("POSTGRES_PASSWORD=CHANGE_ME_DB_PASSWORD"),
    ).toEqual([]);
    expect(
      findSecretHits("GF_SECURITY_ADMIN_PASSWORD=CHANGE_ME_GRAFANA_PASS"),
    ).toEqual([]);
  });

  test("real looking secret assignments still fail", () => {
    expect(findSecretHits("password=supersecret").length).toBe(1);
  });

  test("personal teslamate and home hosts are blocked", () => {
    expect(findSecretHits("teslamate.erbilnas.com").length).toBe(1);
    expect(findSecretHits("home.erbilnas.com").length).toBe(1);
  });

  test("dash detector fails on forbidden punctuation", () => {
    expect(findDashHits("aralik — yasak").length).toBe(1);
    expect(findDashHits("2–3 dk").length).toBe(1);
  });

  test("loopback ipv4 is allowed and other ipv4 stays blocked", () => {
    expect(findSecretHits("ssh -L 4000:127.0.0.1:4000 kullanici@sunucu")).toEqual(
      [],
    );
    expect(findSecretHits("panel 203.0.113.10 uzerinde acik").length).toBe(1);
    expect(
      findSecretHits("once 127.0.0.1 sonra 198.51.100.20").map((hit) => hit.excerpt),
    ).toEqual(["198.51.100.20"]);
  });
});
