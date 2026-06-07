import { Router } from "express";
import {
  getRoles,
  getUsers,
  updateUserRole,
} from "../controllers/user.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/rbac.middleware.js";

const router = Router();

router.use(authMiddleware);
router.use(requirePermission("users:manage"));

router.get("/roles", getRoles);
router.get("/", getUsers);
router.patch("/:id/role", updateUserRole);

export default router;
