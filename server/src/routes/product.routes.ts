import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProductQrCode,
  getProducts,
  updateProduct,
} from "../controllers/product.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getProducts);
router.get("/:id/qrcode", getProductQrCode);
router.get("/:id", getProductById);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
