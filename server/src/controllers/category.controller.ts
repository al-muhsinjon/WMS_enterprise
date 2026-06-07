import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function getCategories(
  _req: Request,
  res: Response,
): Promise<void> {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, description: true },
    orderBy: { name: "asc" },
  });

  res.json({ categories });
}
