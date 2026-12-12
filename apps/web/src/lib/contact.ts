import { z } from "zod";

// Contact message validation — showcase build (D-016): no commercial/pricing
// fields at all; a plain message form. Server-side validation is mandatory (§11.3).

export const contactSchema = z.object({
  // honeypot must stay empty (bot trap)
  website: z.literal("").optional().or(z.undefined()),

  name: z.string().trim().min(2).max(120),
  lastName: z.string().trim().max(120).optional().or(z.literal("")),
  email: z.string().trim().email().max(200).optional().transform(value => value ?? ""),
  phone: z.string().trim().max(24)
    .transform(value => value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15)).replace(/ /g, ""))
    .pipe(z.string().regex(/^\+?\d{7,15}$/)),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  message: z.string().trim().max(2000).default(""),
  consent: z.literal(true),
  locale: z.enum(["fa", "en", "ru"]),
});

export type ContactInput = z.infer<typeof contactSchema>;

// --- Rate limiting (self-hosted, no external service) ---
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

export function rateLimit(key: string): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, retryAfterSec: 0 };
  }
  if (b.count >= MAX_PER_WINDOW) {
    return { ok: false, retryAfterSec: Math.ceil((b.resetAt - now) / 1000) };
  }
  b.count += 1;
  return { ok: true, retryAfterSec: 0 };
}
