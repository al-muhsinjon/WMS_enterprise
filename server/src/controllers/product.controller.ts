import type { Request, Response } from "express";
import QRCode from "qrcode";
import { prisma } from "../lib/prisma.js";

interface ProductBody {
  name?: string;
  sku?: string;
  price?: number;
  image?: string | null;
  categoryId?: string;
}

function getParamId(req: Request): string | undefined {
  const id = req.params["id"];
  return typeof id === "string" ? id : id?.[0];
}

function formatProduct(product: {
  id: string;
  sku: string;
  name: string;
  price: { toString(): string };
  image: string | null;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
  category?: { id: string; name: string };
}) {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    price: Number(product.price),
    image: product.image,
    categoryId: product.categoryId,
    category: product.category,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

async function validateCategoryId(categoryId: string): Promise<boolean> {
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  return category !== null;
}

function parseQueryInt(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export async function getProducts(req: Request, res: Response): Promise<void> {
  const search = String(req.query["search"] ?? "").trim();
  const categoryId = String(req.query["categoryId"] ?? "").trim();
  const minPrice = req.query["minPrice"]
    ? Number(req.query["minPrice"])
    : undefined;
  const maxPrice = req.query["maxPrice"]
    ? Number(req.query["maxPrice"])
    : undefined;
  const page = parseQueryInt(req.query["page"], 1);
  const pageSize = Math.min(parseQueryInt(req.query["pageSize"], 10), 50);
  const skip = (page - 1) * pageSize;

  const priceFilter =
    (minPrice !== undefined && !Number.isNaN(minPrice)) ||
    (maxPrice !== undefined && !Number.isNaN(maxPrice))
      ? {
          ...(minPrice !== undefined &&
            !Number.isNaN(minPrice) && { gte: minPrice }),
          ...(maxPrice !== undefined &&
            !Number.isNaN(maxPrice) && { lte: maxPrice }),
        }
      : undefined;

  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { sku: { contains: search, mode: "insensitive" as const } },
      ],
    }),
    ...(categoryId && { categoryId }),
    ...(priceFilter && { price: priceFilter }),
  };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
  ]);

  res.json({
    products: products.map(formatProduct),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
}

export async function getProductQrCode(
  req: Request,
  res: Response,
): Promise<void> {
  const id = getParamId(req);
  if (!id) {
    res.status(400).json({ message: "Invalid product id" });
    return;
  }

  const product = await prisma.product.findUnique({
    where: { id },
    select: { sku: true },
  });

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  const format = req.query["format"];
  const asJson = format === "json";

  if (asJson) {
    const qrCode = await QRCode.toDataURL(product.sku, {
      width: 256,
      margin: 1,
    });

    res.json({ sku: product.sku, qrCode });
    return;
  }

  const pngBuffer = await QRCode.toBuffer(product.sku, {
    type: "png",
    width: 256,
    margin: 1,
  });

  res.setHeader("Content-Type", "image/png");
  res.setHeader(
    "Content-Disposition",
    `inline; filename="${product.sku}.png"`,
  );
  res.send(pngBuffer);
}

export async function getProductById(
  req: Request,
  res: Response,
): Promise<void> {
  const id = getParamId(req);
  if (!id) {
    res.status(400).json({ message: "Invalid product id" });
    return;
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true } } },
  });

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  res.json({ product: formatProduct(product) });
}

export async function createProduct(
  req: Request,
  res: Response,
): Promise<void> {
  const { name, sku, price, image, categoryId } = req.body as ProductBody;

  if (!name || !sku || price === undefined || !categoryId) {
    res.status(400).json({
      message: "name, sku, price, and categoryId are required",
    });
    return;
  }

  if (typeof price !== "number" || price < 0) {
    res.status(400).json({ message: "price must be a non-negative number" });
    return;
  }

  const categoryExists = await validateCategoryId(categoryId);
  if (!categoryExists) {
    res.status(400).json({ message: "Invalid categoryId" });
    return;
  }

  const existingSku = await prisma.product.findUnique({ where: { sku } });
  if (existingSku) {
    res.status(409).json({ message: "SKU already exists" });
    return;
  }

  const product = await prisma.product.create({
    data: {
      name: name.trim(),
      sku: sku.trim(),
      price,
      image: image ?? null,
      categoryId,
    },
    include: { category: { select: { id: true, name: true } } },
  });

  res.status(201).json({ product: formatProduct(product) });
}

export async function updateProduct(
  req: Request,
  res: Response,
): Promise<void> {
  const id = getParamId(req);
  if (!id) {
    res.status(400).json({ message: "Invalid product id" });
    return;
  }

  const { name, sku, price, image, categoryId } = req.body as ProductBody;

  const existing = await prisma.product.findUnique({
    where: { id },
  });

  if (!existing) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  if (categoryId) {
    const categoryExists = await validateCategoryId(categoryId);
    if (!categoryExists) {
      res.status(400).json({ message: "Invalid categoryId" });
      return;
    }
  }

  if (sku && sku !== existing.sku) {
    const skuTaken = await prisma.product.findUnique({ where: { sku } });
    if (skuTaken) {
      res.status(409).json({ message: "SKU already exists" });
      return;
    }
  }

  if (price !== undefined && (typeof price !== "number" || price < 0)) {
    res.status(400).json({ message: "price must be a non-negative number" });
    return;
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(sku !== undefined && { sku: sku.trim() }),
      ...(price !== undefined && { price }),
      ...(image !== undefined && { image }),
      ...(categoryId !== undefined && { categoryId }),
    },
    include: { category: { select: { id: true, name: true } } },
  });

  res.json({ product: formatProduct(product) });
}

export async function deleteProduct(
  req: Request,
  res: Response,
): Promise<void> {
  const id = getParamId(req);
  if (!id) {
    res.status(400).json({ message: "Invalid product id" });
    return;
  }

  const existing = await prisma.product.findUnique({
    where: { id },
  });

  if (!existing) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  await prisma.product.delete({ where: { id } });

  res.status(204).send();
}
