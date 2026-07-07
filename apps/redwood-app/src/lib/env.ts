import { env as cfEnv } from "cloudflare:workers";

export function getEnv(key: string): string | undefined {
  const fromCf = (cfEnv as unknown as Record<string, string | undefined>)?.[key];
  if (fromCf) return fromCf;
  if (typeof process !== "undefined" && process.env?.[key]) return process.env[key];
  return undefined;
}
