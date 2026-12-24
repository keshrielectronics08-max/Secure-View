import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { analyticsRouter } from "./analytics";
import { contentRouter } from "./content";
import { recordsRouter } from "./records";
import { settingsRouter } from "./settings";

const router = Router();

router.use(requireAuth);
router.use(analyticsRouter);
router.use(contentRouter);
router.use(recordsRouter);
router.use(settingsRouter);

export default router;
