import { readFileSync, readdirSync } from "node:fs";

export function courseFiles(prefix: string): Record<string, unknown> {
  const dir = new URL("../../content/es/" + prefix + "/", import.meta.url);
  return Object.fromEntries(
    readdirSync(dir)
      .filter((name) => name.endsWith(".json"))
      .map((name) => [
        name,
        JSON.parse(readFileSync(new URL(name, dir), "utf8")),
      ]),
  );
}
