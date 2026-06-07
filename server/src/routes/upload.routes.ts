import { Router } from "express";
import { uploadProductImage } from "../controllers/upload.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { productImageUpload } from "../middleware/upload.middleware.js";

const router = Router();

router.use(authMiddleware);
router.post(
  "/product-image",
  productImageUpload.single("image"),
  uploadProductImage,
);

export default router;
