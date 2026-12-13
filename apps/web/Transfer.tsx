import React, { useState } from "react";
import type { Profile } from "../../packages/model";
import { prepareImport } from "./browser-profile";

export function Transfer({ profile, revision, busy }: {
  profile: Profile;
  revision: number;
  busy: boolean;
}) {
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);
  function download() {
    const contents = JSON.stringify({ format: "academia-azure/1", revision, profile });
    const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
    const link = document.createElement("a");
    link.download = "academia-azure-" + new Date().toISOString().slice(0, 10) + ".json";
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function restore(file: File) {
    setMessage("");
    setWorking(true);
    try {
      const applyImport = await prepareImport(await file.text(), profile.version);
      if (!window.confirm("¿Reemplazar el progreso de este navegador con la copia? Exportá primero tu historial actual si querés conservarlo.")) return;
      const result = await applyImport();
      if (result.error) {
        setMessage("El perfil cambió en otra pestaña. Recargá la página antes de volver a importar.");
        return;
      }
      location.reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo abrir el archivo.");
    } finally {
      setWorking(false);
    }
  }
  return (
    <details className="panel curriculum-domain">
      <summary>Continuar en otro dispositivo</summary>
      <p>Descargá tu historial y abrí el archivo en Mi progreso desde el otro dispositivo. Incluye tus respuestas y el historial de la terminal simulada. Los plazos de los simulacros siguen corriendo.</p>
      <div className="actions">
        <button disabled={busy || working} onClick={download}>Exportar progreso</button>
        <label>Importar progreso
          <input type="file" accept=".json,application/json" disabled={busy || working}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void restore(file);
            }} />
        </label>
      </div>
      <p role="status">{message}</p>
    </details>
  );
}
