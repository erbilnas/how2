import { describe, expect, test } from "bun:test";
import { getGuide } from "../data/guides";

function teslamateCode(filename: string): string {
  const guide = getGuide("teslamate");
  if (!guide) throw new Error("teslamate guide missing");
  for (const section of guide.sections) {
    for (const block of section.blocks) {
      if (block.type === "code" && block.filename === filename) {
        return block.code;
      }
    }
  }
  throw new Error(`missing code block ${filename}`);
}

describe("teslamate compose and restore", () => {
  test("COMPOSE is valid YAML with named volumes and loopback ports", () => {
    const compose = teslamateCode("docker-compose.yml");
    const parsed = Bun.YAML.parse(compose) as {
      services: {
        teslamate: { ports: string[] };
        grafana: { ports: string[] };
      };
      volumes: Record<string, unknown>;
    };

    expect(parsed.services.teslamate.ports).toEqual(["127.0.0.1:4000:4000"]);
    expect(parsed.services.grafana.ports).toEqual(["127.0.0.1:3000:3000"]);
    expect(Object.keys(parsed.volumes).sort()).toEqual([
      "mosquitto-conf",
      "mosquitto-data",
      "teslamate-db",
      "teslamate-grafana-data",
    ]);
    expect(compose).toContain("  mosquitto-data:");
    expect(compose).not.toMatch(/^\s+mosquitto-data\s*$/m);
  });

  test("RESTORE follows the official drop and recreate sequence", () => {
    const restore = teslamateCode("geri-yukle.sh");
    expect(restore).toContain("docker compose stop teslamate");
    expect(restore).toContain("DROP SCHEMA public CASCADE");
    expect(restore).toContain("CREATE SCHEMA public");
    expect(restore).toContain("CREATE EXTENSION cube WITH SCHEMA public");
    expect(restore).toContain("CREATE EXTENSION earthdistance WITH SCHEMA public");
    expect(restore).toContain(
      "docker compose exec -T database psql -U teslamate teslamate < ./teslamate.bck",
    );
    expect(restore).toContain("docker compose start teslamate");
  });
});
