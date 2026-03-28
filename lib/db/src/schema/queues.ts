import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { tableTypesTable } from "./tableTypes";

export const queuesTable = pgTable("queues", {
  id: serial("id").primaryKey(),
  tableTypeId: integer("table_type_id").notNull().references(() => tableTypesTable.id),
  queueNumber: integer("queue_number").notNull(),
  customerName: text("customer_name"),
  phoneNumber: text("phone_number"),
  partySize: integer("party_size").notNull().default(1),
  status: text("status").notNull().default("waiting"),
  calledAt: timestamp("called_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertQueueSchema = createInsertSchema(queuesTable).omit({ id: true, createdAt: true, calledAt: true });
export type InsertQueue = z.infer<typeof insertQueueSchema>;
export type Queue = typeof queuesTable.$inferSelect;
