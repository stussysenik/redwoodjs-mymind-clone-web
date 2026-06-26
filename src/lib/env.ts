// Server-only env access. RedwoodSDK runs on workerd; secrets land on the
// Cloudflare `env` binding. We also fall back to process.env (populated under
// nodejs_compat in dev) so the same code works in both worlds.
import { env as cfEnv } from "cloudflare:workers";

export function getEnv(key: string): string | undefined {
  const fromCf = (cfEnv as unknown as Record<string, string | undefined>)?.[key];
  if (fromCf) return fromCf;
  if (typeof process !== "undefined" && process.env?.[key]) return process.env[key];
  return undefined;
}
