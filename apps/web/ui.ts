import type { Action, Profile } from "../../packages/model.ts";
// getRandomValues también está disponible cuando se abre el aula por HTTP en la LAN.
export function requestId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}
export type Send = (action: Action) => Promise<Profile | undefined>;
export const go = (page: string) => {
  location.hash = page;
  window.scrollTo({ top: 0, behavior: "instant" });
};
export const percent = (n: number, d: number) =>
  d ? Math.round((100 * n) / d) : 0;
