import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const dynamo = new DynamoDBClient({});
export const ddb = DynamoDBDocumentClient.from(dynamo);

export function json(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      ...extraHeaders
    },
    body: JSON.stringify(body)
  };
}

export function ok(body) {
  return json(200, body);
}

export function badRequest(message, details = null) {
  return json(400, { message, details });
}

export function unauthorized(message = "Unauthorized") {
  return json(401, { message });
}

export function serverError(message = "Server error", details = null) {
  return json(500, { message, details });
}

export function parseBody(event) {
  if (!event?.body) return {};
  try {
    return JSON.parse(event.body);
  } catch {
    return {};
  }
}

export function getQuery(event, key, fallback = null) {
  return event?.queryStringParameters?.[key] ?? fallback;
}

export function corsPreflight() {
  return {
    statusCode: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
    },
    body: ""
  };
}
