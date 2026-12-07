import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const code6 = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
export const token = () => randomBytes(24).toString("base64url");
export const sameHash = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
