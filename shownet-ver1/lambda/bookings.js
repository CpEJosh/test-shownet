import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuid } from "uuid";
import { ddb, ok, badRequest, serverError, corsPreflight, parseBody } from "./_shared.js";

const BOOKINGS_TABLE = process.env.BOOKINGS_TABLE || "shownet-bookings";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  const body = parseBody(event);
  const required = ["userId", "movieId", "showtimeId", "date", "time", "seatCount"];
  const missing = required.filter((k) => !body?.[k]);

  if (missing.length > 0) {
    return badRequest("Missing required fields", { missing });
  }

  const bookingId = body.bookingId || `B-${uuid()}`;
  const item = {
    bookingId,
    userId: body.userId,
    userDisplayName: body.userDisplayName || body.userId,
    movieId: body.movieId,
    movieTitle: body.movieTitle || "",
    showtimeId: body.showtimeId,
    date: body.date,
    time: body.time,
    seatCount: body.seatCount,
    createdAt: new Date().toISOString()
  };

  try {
    await ddb.send(
      new PutCommand({
        TableName: BOOKINGS_TABLE,
        Item: item
      })
    );

    return ok({ bookingId });
  } catch (err) {
    return serverError("Failed to create booking", err?.message || err);
  }
};
