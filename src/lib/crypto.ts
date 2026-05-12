import crypto from "node:crypto";

export function hashJson(value: unknown) {
  return crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function makeId(input: string) {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}
