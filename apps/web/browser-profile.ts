import { catalog, change, expire } from "../../packages/learning/learning.ts";
import {
  emptyProfile,
  type Profile,
  type Action,
} from "../../packages/model.ts";

// IndexedDB serializa las transacciones de escritura incluso entre pestañas.
function transact(
  action?: Action,
  version?: number,
  replacement?: Profile,
): Promise<{ profile: Profile; error?: string }> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("academia-azure", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("progreso");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("progreso", "readwrite");
      const store = tx.objectStore("progreso");
      const entry = store.get("estudiante");
      let profile: Profile;
      let error: string | undefined;
      let failure: unknown;
      entry.onsuccess = () => {
        try {
          profile = entry.result ?? emptyProfile();
          const now = Date.now();
          let changed = expire(profile, now);
          if ((action || replacement) && profile.version !== version) {
            error =
              "Otra pestaña actualizó el progreso. Revisá el estado y repetí la acción.";
          } else if (replacement) {
            profile = { ...replacement, version: profile.version };
            expire(profile, now);
            changed = true;
          } else if (action) {
            change(profile, action, now);
            changed = true;
          }
          if (changed) profile.version++;
          if (changed || entry.result === undefined)
            store.put(profile, "estudiante");
        } catch (err) {
          failure = err;
          tx.abort();
        }
      };
      tx.oncomplete = () => {
        db.close();
        resolve({ profile, error });
      };
      tx.onabort = () => {
        db.close();
        reject(
          failure ??
            tx.error ??
            Error("No se pudo guardar el progreso en este navegador."),
        );
      };
    };
  });
}

export async function openAula() {
  return { catalog, ...(await transact()) };
}
export function saveAction(action: Action, version: number) {
  return transact(action, version);
}

export async function prepareImport(input: string, version: number) {
  const { readBackup } = await import("../../packages/learning/backup");
  const replacement = readBackup(input, catalog);
  return () => transact(undefined, version, replacement);
}
