import { ok, corsPreflight } from "./_shared.js";

export const handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return corsPreflight();

  return ok({
    endpoints: {
      movies: "/movies",
      movieDetails: "/movies",
      showtimes: "/showtimes",
      seats: "/seats",
      bookings: "/bookings",
      userBookings: "/bookings/user",
      login: "/auth/login",
      logout: "/auth/logout",
      session: "/auth/session",
      qrcode: "/qrcode",
      logs: "/logs",
      health: "/health"
    }
  });
};
