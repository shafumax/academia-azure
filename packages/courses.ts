export const courseInfo = {
  "AZ-900": {
    domains: [
      "Conceptos de nube",
      "Arquitectura y servicios",
      "Administración y gobernanza",
    ],
    weights: ["25–30 %", "35–40 %", "30–35 %"],
    distribution: [11, 16, 13],
    minutes: 45,
    revision: "20 de julio de 2026",
    credential: "azure-fundamentals",
    prereq: "Alcanza con saber usar un navegador.",
  },
  "AZ-104": {
    domains: [
      "Identidades y gobernanza",
      "Almacenamiento",
      "Recursos de proceso",
      "Redes virtuales",
      "Supervisión y mantenimiento",
    ],
    weights: ["20–25 %", "15–20 %", "20–25 %", "15–20 %", "10–15 %"],
    distribution: [9, 7, 10, 8, 6],
    minutes: 100,
    revision: "17 de abril de 2026",
    credential: "azure-administrator",
    prereq:
      "Conviene poder interpretar una dirección IP y una subred, distinguir archivos y discos y trabajar con usuarios, grupos y una terminal. Si recién empezás, cursá primero AZ-900.",
  },
};
