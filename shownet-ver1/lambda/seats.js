import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, ok, badRequest, serverError, corsPreflight, getQuery } from "./_shared.js";

const SEATS_TABLE = process.env.SEATS_TABLE || "shownet-seats";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  const showtimeId = getQuery(event, "showtimeId");
  if (!showtimeId) {
    return badRequest("showtimeId is required");
  }

  try {
    const result = await ddb.send(
      new QueryCommand({
        TableName: SEATS_TABLE,
        KeyConditionExpression: "showtimeId = :s",
        ExpressionAttributeValues: {
          ":s": showtimeId
        }
      })
    );

    const seats = result.Items || [];
    return ok({ seats });
  } catch (err) {
    return serverError("Failed to load seats", err?.message || err);
  }
};
