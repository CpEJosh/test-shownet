import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { ddb, ok, badRequest, serverError, corsPreflight, getQuery } from "./_shared.js";

const SHOWTIMES_TABLE = process.env.SHOWTIMES_TABLE || "shownet-showtimes";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  const movieId = getQuery(event, "movieId");
  const date = getQuery(event, "date");

  if (!movieId || !date) {
    return badRequest("movieId and date are required");
  }

  try {
    const result = await ddb.send(
      new QueryCommand({
        TableName: SHOWTIMES_TABLE,
        KeyConditionExpression: "movieId = :m and begins_with(showDateTime, :d)",
        ExpressionAttributeValues: {
          ":m": movieId,
          ":d": date
        }
      })
    );

    const showtimes = (result.Items || []).map((item) => ({
      id: item.showtimeId || item.showDateTime,
      time: item.showTime || item.showDateTime
    }));

    return ok({ showtimes });
  } catch (err) {
    return serverError("Failed to load showtimes", err?.message || err);
  }
};
