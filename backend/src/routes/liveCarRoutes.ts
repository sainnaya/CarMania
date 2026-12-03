
import { Router } from "express";

import {
  getLiveMakes,
  getLiveModels,
  getLiveCarDetails
} from "../controllers/liveCarController";

const router = Router();

router.get("/makes", getLiveMakes);
router.get("/models", getLiveModels);
router.get("/details", getLiveCarDetails);

export default router;
