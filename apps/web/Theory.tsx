import React, { useState } from "react";
import az900 from "../../docs/teoria/AZ-900.md?raw";
import az104 from "../../docs/teoria/AZ-104.md?raw";
import type { Track } from "../../packages/model";
function groups(text: string) {
  return text
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [title, ...lines] = block.split(/\r?\n/);
      const topics = lines
        .filter((l) => /^\| \d/.test(l))
        .map((line) => {
          const [id, name, goal, links] = line
            .split("|")
            .slice(1, 5)
            .map((x) => x.trim());
          return {
            id,
            name,
            goal,
            sources: Array.from(
              links.matchAll(
                /\[([^\]]+)\]\((https:\/\/learn\.microsoft\.com\/[^)]+)\)/g,
              ),
              (m) => ({ label: m[1], url: m[2] }),
            ),
          };
        });
      return { title, topics };
    });
}
const theory = { "AZ-900": groups(az900), "AZ-104": groups(az104) };
export function Theory({ track }: { track: Track }) {
  const [query, setQuery] = useState("");
  const all = theory[track];
  const fold = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const matches = all
    .map((g) => ({
      ...g,
      topics: g.topics.filter((t) =>
        fold(g.title + " " + t.id + " " + t.name + " " + t.goal).includes(
          fold(query.trim()),
        ),
      ),
    }))
    .filter((g) => g.topics.length > 0);
  return (
    <section className="panel theory">
      <h2>Temario y teoría oficial</h2>
      <p>
        Consultá los {all.reduce((a, g) => a + g.topics.length, 0)} objetivos de
        la ruta y sus lecturas en Microsoft Learn.
      </p>
      <label>
        Buscar objetivo
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tema o identificador"
        />
      </label>
      {matches.length === 0 && (
        <p>No se encontraron objetivos con ese término.</p>
      )}
      {matches.map((g) => (
        <details key={g.title} open={query ? true : undefined}>
          <summary>
            {g.title} <small>{g.topics.length} objetivos</small>
          </summary>
          {g.topics.map((t) => (
            <div className="theory-topic" key={t.id}>
              <small>{t.id}</small>
              <b>{t.name}</b>
              <p>{t.goal}</p>

              <a
                href={
                  "#clase/az" +
                  t.id.split(".")[0] +
                  "-" +
                  t.id.split(".")[1] +
                  "/" +
                  t.id
                }
              >
                Estudiar este objetivo
              </a>
              {t.sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
                  {s.label} ↗{" "}
                </a>
              ))}
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}
