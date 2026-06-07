import type { Request, Response } from "express";

export async function uploadProductImage(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.file) {
    res.status(400).json({ message: "Image file is required" });
    return;
  }

  const imageUrl = `/uploads/products/${req.file.filename}`;

  res.status(201).json({
    imageUrl,
    filename: req.file.filename,
    originalName: req.file.originalname,
    size: req.file.size,
  });
}
