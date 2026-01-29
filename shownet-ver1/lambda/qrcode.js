import QRCode from "qrcode";
import { ok, badRequest, corsPreflight, parseBody, serverError } from "./_shared.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  const body = parseBody(event);
  if (!body || !body.bookingId) {
    return badRequest("bookingId is required");
  }

  try {
    const data = JSON.stringify({
      bookingId: body.bookingId,
      movie: body.movieTitle,
      date: body.date,
      time: body.time,
      seatCount: body.seatCount,
      user: body.userDisplayName || body.userId
    });

    const qrCodeDataUri = await QRCode.toDataURL(data, { width: 256 });

    return ok({ qrCodeDataUri });
  } catch (err) {
    return serverError("Failed to generate QR code", err?.message || err);
  }
};
