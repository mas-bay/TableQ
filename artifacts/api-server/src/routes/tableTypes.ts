import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tableTypesTable } from "@workspace/db";
import {
  UpdateTableTypeParams,
  UpdateTableTypeBody,
  UpdateTableTypeResponse,
  ListTableTypesResponse,
} from "@workspace/api-zod";
import { broadcastUpdate } from "../lib/sse";

const router: IRouter = Router();

router.get("/table-types", async (_req, res): Promise<void> => {
  const types = await db.select().from(tableTypesTable).orderBy(tableTypesTable.id);
  res.json(ListTableTypesResponse.parse(types));
});

router.patch("/table-types/:id", async (req, res): Promise<void> => {
  const params = UpdateTableTypeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateTableTypeBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [updated] = await db
    .update(tableTypesTable)
    .set(body.data)
    .where(eq(tableTypesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Table type not found" });
    return;
  }

  broadcastUpdate();
  res.json(UpdateTableTypeResponse.parse(updated));
});

export default router;
