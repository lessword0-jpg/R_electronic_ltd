import "server-only";

import { neon } from "@neondatabase/serverless";

export const invalidDatabaseUrlMessage =
  "DATABASE_URL must be a valid PostgreSQL connection URL.";

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to access the product database.");
  }

  let databaseUrl: URL;
  try {
    databaseUrl = new URL(connectionString);
  } catch {
    throw new Error(invalidDatabaseUrlMessage);
  }
  if (
    (databaseUrl.protocol !== "postgres:" &&
      databaseUrl.protocol !== "postgresql:") ||
    !databaseUrl.hostname
  ) {
    throw new Error(invalidDatabaseUrlMessage);
  }

  return neon(connectionString);
}
