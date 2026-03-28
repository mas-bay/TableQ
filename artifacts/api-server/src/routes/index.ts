import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tableTypesRouter from "./tableTypes";
import queuesRouter from "./queues";
import eventsRouter from "./events";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tableTypesRouter);
router.use(queuesRouter);
router.use(eventsRouter);

export default router;
