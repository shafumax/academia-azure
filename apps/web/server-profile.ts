import type { Action, Catalog, Profile } from "../../packages/model";
import { requestId } from "./ui";

export async function openAula(): Promise<{
  catalog: Catalog;
  profile: Profile;
}> {
  const response = await fetch("/api/profile");
  if (!response.ok) throw Error("No se pudo abrir el aula.");
  return response.json();
}

export async function saveAction(
  action: Action,
  version: number,
): Promise<{ profile: Profile; error?: string }> {
  const body = JSON.stringify({ action, version, request: requestId() });
  const options = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  };
  let response: Response;
  try {
    response = await fetch("/api/profile", options);
  } catch {
    response = await fetch("/api/profile", options);
  }
  const data = await response.json();
  if (!response.ok && !data.profile)
    throw Error(data.error || "No se pudo guardar el cambio.");
  return data;
}
