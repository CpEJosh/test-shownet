import { v4 as uuid } from "uuid";
import { ok, badRequest, corsPreflight, parseBody } from "./_shared.js";

// Simple demo auth. Replace with Cognito or your own user store.
export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  const body = parseBody(event);
  const username = body.username?.trim();

  if (!username) {
    return badRequest("username is required");
  }

  // Demo token (not secure). Replace with JWT issuance.
  const token = `demo-${uuid()}`;

  return ok({
    userId: username,
    username,
    displayName: username,
    token
  });
};
