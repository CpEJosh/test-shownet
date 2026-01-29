import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, ok, serverError, corsPreflight } from "./_shared.js";

const MOVIES_TABLE = process.env.MOVIES_TABLE || "shownet-movies";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  try {
    const result = await ddb.send(new ScanCommand({ TableName: MOVIES_TABLE }));
    const movies = result.Items || [];
    return ok({ movies });
  } catch (err) {
    return serverError("Failed to load movies", err?.message || err);
  }
};
