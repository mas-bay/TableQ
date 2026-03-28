import { Router, type IRouter } from "express";
import { addSSEClient, removeSSEClient } from "../lib/sse";

const router: IRouter = Router();

router.get("/events", (req, res): void => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  res.write(`: connected\n\n`);

  const client = addSSEClient(res);

  req.on("close", () => {
    removeSSEClient(client);
  });
});

export default router;
