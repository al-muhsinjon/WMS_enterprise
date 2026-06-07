import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:3000"),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NODE_ENV: process.env.NODE_ENV,
});

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten());
}

export const env = {
  apiUrl: parsed.success
    ? parsed.data.NEXT_PUBLIC_API_URL
    : "http://localhost:3000",
  isDev: (parsed.success ? parsed.data.NODE_ENV : "development") === "development",
  requestTimeoutMs: 15_000,
} as const;
