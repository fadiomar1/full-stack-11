import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().default("postgresql://careerpilot:careerpilot@localhost:5432/careerpilot"),
  JWT_SECRET: z.string().min(16).default("dev-secret-change-me-now"),
  JWT_EXPIRES_IN: z.string().default("1h"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  CLIENT_URL: z.string().default("http://localhost:3000"),
});
export const config = schema.parse(process.env);
