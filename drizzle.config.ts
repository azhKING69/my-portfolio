import { defineConfig } from "drizzle-kit";

const dbUrl = process.env.DATABASE_URL ?? "file:./data/portfolio.db";

export default defineConfig(
  dbUrl.startsWith("file:")
    ? {
        schema: "./src/db/schema.ts",
        out: "./drizzle",
        dialect: "sqlite",
        dbCredentials: {
          url: dbUrl,
        },
      }
    : {
        schema: "./src/db/schema.ts",
        out: "./drizzle",
        dialect: "turso",
        dbCredentials: {
          url: dbUrl,
          authToken: process.env.DATABASE_AUTH_TOKEN,
        },
      }
);
