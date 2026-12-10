const files = import.meta.glob(
  ["../../content/es/az*/*.json", "!../../content/es/az104/operaciones.json"],
  {
    eager: true,
    import: "default",
  },
);

export function courseFiles(prefix: string): Record<string, unknown> {
  const dir = "../../content/es/" + prefix + "/";
  return Object.fromEntries(
    Object.entries(files)
      .filter(([path]) => path.startsWith(dir))
      .map(([path, contents]) => [path.slice(dir.length), contents]),
  );
}
