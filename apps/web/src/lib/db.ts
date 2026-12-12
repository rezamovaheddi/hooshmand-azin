import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

// Prisma client singleton (dev hot-reload safe)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const tursoUrl = process.env.TURSO_DATABASE_URL;
const tursoToken = process.env.TURSO_AUTH_TOKEN;

if (Boolean(tursoUrl) !== Boolean(tursoToken)) {
  throw new Error("Set both TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.");
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(tursoUrl && tursoToken
      ? { adapter: new PrismaLibSQL({ url: tursoUrl, authToken: tursoToken }, { timestampFormat: "unixepoch-ms" }) }
      : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
