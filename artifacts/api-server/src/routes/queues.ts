import { Router, type IRouter } from "express";
import { eq, and, count, sql } from "drizzle-orm";
import { db, queuesTable, tableTypesTable } from "@workspace/db";
import {
  ListQueuesQueryParams,
  ListQueuesResponse,
  JoinQueueBody,
  CallQueueParams,
  CallQueueResponse,
  SkipQueueParams,
  SkipQueueResponse,
  RemoveQueueParams,
  RemoveQueueResponse,
  CallNextQueueParams,
  CallNextQueueResponse,
  GetQueueSummaryResponse,
} from "@workspace/api-zod";
import { broadcastUpdate } from "../lib/sse";

const router: IRouter = Router();

router.get("/queues/summary", async (_req, res): Promise<void> => {
  const types = await db.select().from(tableTypesTable).orderBy(tableTypesTable.id);

  const summary = await Promise.all(
    types.map(async (t) => {
      const waitingRows = await db
        .select({ count: count() })
        .from(queuesTable)
        .where(and(eq(queuesTable.tableTypeId, t.id), eq(queuesTable.status, "waiting")));

      const waitingCount = Number(waitingRows[0]?.count ?? 0);

      const calledRows = await db
        .select({ queueNumber: queuesTable.queueNumber })
        .from(queuesTable)
        .where(and(eq(queuesTable.tableTypeId, t.id), eq(queuesTable.status, "called")))
        .orderBy(sql`${queuesTable.calledAt} desc`)
        .limit(1);

      const currentlyCalledNumber = calledRows[0]?.queueNumber ?? null;

      return {
        tableTypeId: t.id,
        tableTypeName: t.name,
        capacity: t.capacity,
        isAvailable: t.isAvailable,
        waitingCount,
        estimatedWaitMinutes: waitingCount * t.avgServiceMinutes,
        avgServiceMinutes: t.avgServiceMinutes,
        currentlyCalledNumber,
      };
    })
  );

  res.json(GetQueueSummaryResponse.parse(summary));
});

router.get("/queues", async (req, res): Promise<void> => {
  const queryParams = ListQueuesQueryParams.safeParse(req.query);
  if (!queryParams.success) {
    res.status(400).json({ error: queryParams.error.message });
    return;
  }

  const conditions = [];
  if (queryParams.data.tableTypeId !== undefined) {
    conditions.push(eq(queuesTable.tableTypeId, queryParams.data.tableTypeId));
  }
  if (queryParams.data.status !== undefined) {
    conditions.push(eq(queuesTable.status, queryParams.data.status));
  }

  const rows =
    conditions.length > 0
      ? await db.select().from(queuesTable).where(and(...conditions)).orderBy(queuesTable.createdAt)
      : await db.select().from(queuesTable).orderBy(queuesTable.createdAt);

  res.json(ListQueuesResponse.parse(rows));
});

router.post("/queues", async (req, res): Promise<void> => {
  const body = JoinQueueBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const tableType = await db
    .select()
    .from(tableTypesTable)
    .where(eq(tableTypesTable.id, body.data.tableTypeId))
    .limit(1);

  if (!tableType[0]) {
    res.status(400).json({ error: "Invalid table type" });
    return;
  }

  const maxResult = await db
    .select({ max: sql<number>`coalesce(max(${queuesTable.queueNumber}), 0)` })
    .from(queuesTable)
    .where(eq(queuesTable.tableTypeId, body.data.tableTypeId));

  const nextNumber = Number(maxResult[0]?.max ?? 0) + 1;

  const [entry] = await db
    .insert(queuesTable)
    .values({
      tableTypeId: body.data.tableTypeId,
      queueNumber: nextNumber,
      customerName: body.data.customerName ?? null,
      phoneNumber: body.data.phoneNumber ?? null,
      partySize: body.data.partySize,
      status: "waiting",
    })
    .returning();

  broadcastUpdate();
  res.status(201).json(entry);
});

router.post("/queues/next/:tableTypeId", async (req, res): Promise<void> => {
  const params = CallNextQueueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [next] = await db
    .select()
    .from(queuesTable)
    .where(and(eq(queuesTable.tableTypeId, params.data.tableTypeId), eq(queuesTable.status, "waiting")))
    .orderBy(queuesTable.queueNumber)
    .limit(1);

  if (!next) {
    res.status(404).json({ error: "No waiting queue entries found" });
    return;
  }

  const [updated] = await db
    .update(queuesTable)
    .set({ status: "called", calledAt: new Date() })
    .where(eq(queuesTable.id, next.id))
    .returning();

  broadcastUpdate();
  res.json(CallNextQueueResponse.parse(updated));
});

router.post("/queues/:id/call", async (req, res): Promise<void> => {
  const params = CallQueueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(queuesTable)
    .set({ status: "called", calledAt: new Date() })
    .where(eq(queuesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Queue entry not found" });
    return;
  }

  broadcastUpdate();
  res.json(CallQueueResponse.parse(updated));
});

router.post("/queues/:id/skip", async (req, res): Promise<void> => {
  const params = SkipQueueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(queuesTable)
    .set({ status: "skipped" })
    .where(eq(queuesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Queue entry not found" });
    return;
  }

  broadcastUpdate();
  res.json(SkipQueueResponse.parse(updated));
});

router.post("/queues/:id/remove", async (req, res): Promise<void> => {
  const params = RemoveQueueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [updated] = await db
    .update(queuesTable)
    .set({ status: "removed" })
    .where(eq(queuesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Queue entry not found" });
    return;
  }

  broadcastUpdate();
  res.json(RemoveQueueResponse.parse(updated));
});

export default router;
