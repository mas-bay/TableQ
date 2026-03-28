import { db, tableTypesTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "./logger";

export async function seedDefaultData(): Promise<void> {
  const result = await db.select({ count: count() }).from(tableTypesTable);
  const existing = Number(result[0]?.count ?? 0);

  if (existing > 0) {
    return;
  }

  logger.info("Seeding default table types...");

  await db.insert(tableTypesTable).values([
    { name: "Table for 2", capacity: 2, avgServiceMinutes: 25, isAvailable: true },
    { name: "Table for 4", capacity: 4, avgServiceMinutes: 35, isAvailable: true },
    { name: "Table for 6", capacity: 6, avgServiceMinutes: 45, isAvailable: true },
    { name: "VIP Room", capacity: 10, avgServiceMinutes: 60, isAvailable: true },
  ]);

  logger.info("Default table types seeded.");
}
