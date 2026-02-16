import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "sqlite",
  driver: "libsql",
  dbCredentials: {
    url: process.env.SQLITE_DB_PATH || `file:./data.sqlite`,
  },
});
