import { ok, corsPreflight } from "./_shared.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();
  return ok({ status: "ok", timestamp: new Date().toISOString() });
};
