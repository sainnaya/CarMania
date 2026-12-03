
import { Router } from "express";
import {
  getCars,
  getCarById,
  createCar
} from "../controllers/carController";

const router = Router();

router.get("/", getCars);
router.get("/:id", getCarById);
router.post("/", createCar);

export default router;

