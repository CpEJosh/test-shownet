import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, ok, badRequest, corsPreflight, parseBody, serverError } from "./_shared.js";

const LOGS_TABLE = process.env.LOGS_TABLE || "shownet-logs";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  const body = parseBody(event);
  const required = ["userId", "action", "details", "timestamp"];
  const missing = required.filter((k) => !body?.[k]);

  if (missing.length > 0) {
    return badRequest("Missing required fields", { missing });
  }

  try {
    await ddb.send(
      new PutCommand({
        TableName: LOGS_TABLE,
        Item: {
          userId: body.userId,
          action: body.action,
          details: body.details,
          timestamp: body.timestamp
        }
      })
    );

    return ok({ status: "logged" });
  } catch (err) {
    return serverError("Failed to log activity", err?.message || err);
  }
};
