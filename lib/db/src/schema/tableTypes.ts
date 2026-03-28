import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tableTypesTable = pgTable("table_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull(),
  avgServiceMinutes: integer("avg_service_minutes").notNull().default(30),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTableTypeSchema = createInsertSchema(tableTypesTable).omit({ id: true, createdAt: true });
export type InsertTableType = z.infer<typeof insertTableTypeSchema>;
export type TableType = typeof tableTypesTable.$inferSelect;
