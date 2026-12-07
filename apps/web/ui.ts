import type { Action, Profile } from "../../packages/model.ts";
export type Send = (action: Action) => Promise<Profile | undefined>;
export const go = (page: string) => {
  location.hash = page;
  window.scrollTo({ top: 0, behavior: "instant" });
};
export const percent = (n: number, d: number) =>
  d ? Math.round((100 * n) / d) : 0;
