import { Router } from "express";
import {
  addStock,
  auditStock,
  exportInventory,
  exportTransactions,
  getInventory,
  getTransactions,
  removeStock,
  transferStock,
} from "../controllers/inventory.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/transactions/export", exportTransactions);
router.get("/export", exportInventory);
router.get("/transactions", getTransactions);
router.get("/", getInventory);
router.post("/add", addStock);
router.post("/remove", removeStock);
router.post("/transfer", transferStock);
router.post("/audit", auditStock);

export default router;
