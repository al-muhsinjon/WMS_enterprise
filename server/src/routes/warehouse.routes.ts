import { Router } from "express";
import {
  createWarehouse,
  deleteWarehouse,
  getWarehouses,
  updateWarehouse,
} from "../controllers/warehouse.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getWarehouses);
router.post("/", requirePermission("warehouses:manage"), createWarehouse);
router.put("/:id", requirePermission("warehouses:manage"), updateWarehouse);
router.delete("/:id", requirePermission("warehouses:manage"), deleteWarehouse);

export default router;
