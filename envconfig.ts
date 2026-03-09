import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { z } from 'zod';

const envFileName = process.env.NODE_ENV === "production" ? ".env.production" : ".env.local";
const envFilePath = path.resolve(process.cwd(), envFileName);
const defaultEnvPath = path.resolve(process.cwd(), ".env");

// Load NODE_ENV specific env file if it exists; otherwise fall back to .env
const dotenvResult = dotenv.config({
  path: fs.existsSync(envFilePath) ? envFilePath : defaultEnvPath
});

if (process.env.DEBUG_ENVCONFIG === "1") {
  const parsedKeys = Object.keys(dotenvResult.parsed ?? {});
  const envKeys = Object.keys(process.env);
  console.log("[envconfig] cwd", process.cwd());
  console.log("[envconfig] envFilePath", envFilePath);
  console.log("[envconfig] defaultEnvPath", defaultEnvPath);
  console.log("[envconfig] dotenv.parsed keys", parsedKeys);
  console.log("[envconfig] process.env keys", envKeys);
  console.log("[envconfig] DB_USER parsed", dotenvResult.parsed?.DB_USER ?? "<missing>");
  console.log("[envconfig] DB_USER env", process.env.DB_USER ?? "<missing>");
}

const envSchema = z.object({
  NODE_ENV: z.string().optional(),
  PORT: z.coerce.number(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_HOST: z.string(),
  DB_PORT: z.string(),
  DB_NAME: z.string(),
  BETTER_AUTH_SECRET: z.string(),
  BETTER_AUTH_URL: z.string(),
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  // OAuth redirect URLs
  MOBILE_URL: z.string().optional(), // Deep link for mobile (default: letspill://)
  WEB_URL: z.string().optional(),    // Web frontend URL (default: http://localhost:8081)
  DB_CONNECTION_STRING: z.string().optional()
});

// Load config and throw an error if something is missing
const ENV_CONFIG = envSchema.parse({
  ...(dotenvResult.parsed ?? {}),
  ...process.env
});

const connectionString = "postgresql://"
  + ENV_CONFIG.DB_USER
  + ":"
  + ENV_CONFIG.DB_PASSWORD
  + "@"
  + ENV_CONFIG.DB_HOST
  + ":"
  + ENV_CONFIG.DB_PORT
  + "/"
  + ENV_CONFIG.DB_NAME
  + "?sslmode=no-verify"

ENV_CONFIG.NODE_ENV = process.env.NODE_ENV;
ENV_CONFIG.DB_CONNECTION_STRING = connectionString

export default ENV_CONFIG;
