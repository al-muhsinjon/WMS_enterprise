import type { Request, Response } from "express";
import { TransactionType } from "../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";
import { notifyLowStockIfNeeded } from "../services/inventory-notification.service.js";
import {
  buildInventoryWhere,
  buildPaginationMeta,
  buildTransactionWhere,
  parsePagination,
  toCsv,
} from "../services/inventory.service.js";

interface StockBody {
  productId?: string;
  warehouseId?: string;
  quantity?: number;
  notes?: string;
}

interface TransferBody {
  productId?: string;
  fromWarehouseId?: string;
  toWarehouseId?: string;
  quantity?: number;
  notes?: string;
}

interface AuditBody {
  productId?: string;
  warehouseId?: string;
  actualQuantity?: number;
  notes?: string;
}

const inventoryInclude = {
  product: { select: { id: true, name: true, sku: true } },
  warehouse: { select: { id: true, name: true } },
} as const;

const transactionInclude = {
  product: { select: { id: true, name: true, sku: true } },
  warehouse: { select: { id: true, name: true } },
  user: { select: { id: true, email: true, firstName: true, lastName: true } },
} as const;

function formatInventory(record: {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  minStockLevel: number;
  createdAt: Date;
  updatedAt: Date;
  product: { id: string; name: string; sku: string };
  warehouse: { id: string; name: string };
}) {
  return {
    id: record.id,
    productId: record.productId,
    warehouseId: record.warehouseId,
    quantity: record.quantity,
    minStockLevel: record.minStockLevel,
    product: record.product,
    warehouse: record.warehouse,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function formatTransaction(record: {
  id: string;
  inventoryId: string;
  productId: string;
  warehouseId: string;
  userId: string;
  type: string;
  quantity: number;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  product: { id: string; name: string; sku: string };
  warehouse: { id: string; name: string };
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}) {
  return {
    id: record.id,
    inventoryId: record.inventoryId,
    productId: record.productId,
    warehouseId: record.warehouseId,
    userId: record.userId,
    type: record.type,
    quantity: record.quantity,
    notes: record.notes,
    product: record.product,
    warehouse: record.warehouse,
    user: record.user,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function parsePositiveQuantity(quantity: unknown): number | null {
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) {
    return null;
  }
  return quantity;
}

function parseNonNegativeQuantity(quantity: unknown): number | null {
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 0) {
    return null;
  }
  return quantity;
}

async function validateProductAndWarehouse(
  productId: string,
  warehouseId: string,
): Promise<string | null> {
  const [product, warehouse] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId } }),
    prisma.warehouse.findUnique({ where: { id: warehouseId } }),
  ]);

  if (!product) return "Invalid productId";
  if (!warehouse) return "Invalid warehouseId";
  if (!warehouse.isActive) return "Warehouse is not active";
  return null;
}

function getUserId(req: Request): string | null {
  return req.user?.sub ?? null;
}

function parseInventoryQuery(req: Request) {
  return {
    search: String(req.query["search"] ?? "").trim() || undefined,
    warehouseId: String(req.query["warehouseId"] ?? "").trim() || undefined,
    productId: String(req.query["productId"] ?? "").trim() || undefined,
    lowStock: req.query["lowStock"] === "true",
  };
}

function parseTransactionQuery(req: Request) {
  return {
    search: String(req.query["search"] ?? "").trim() || undefined,
    warehouseId: String(req.query["warehouseId"] ?? "").trim() || undefined,
    productId: String(req.query["productId"] ?? "").trim() || undefined,
    type: String(req.query["type"] ?? "").trim() || undefined,
    dateFrom: String(req.query["dateFrom"] ?? "").trim() || undefined,
    dateTo: String(req.query["dateTo"] ?? "").trim() || undefined,
  };
}

export async function getInventory(req: Request, res: Response): Promise<void> {
  const pagination = parsePagination(req.query as Record<string, unknown>);
  const queryParams = parseInventoryQuery(req);
  const where = buildInventoryWhere(queryParams);

  const [total, inventory] = await Promise.all([
    prisma.inventory.count({ where }),
    prisma.inventory.findMany({
      where,
      include: inventoryInclude,
      orderBy: { updatedAt: "desc" },
      skip: pagination.skip,
      take: pagination.pageSize,
    }),
  ]);

  res.json({
    inventory: inventory.map(formatInventory),
    pagination: buildPaginationMeta(total, pagination.page, pagination.pageSize),
  });
}

export async function getTransactions(
  req: Request,
  res: Response,
): Promise<void> {
  const pagination = parsePagination(req.query as Record<string, unknown>);
  const queryParams = parseTransactionQuery(req);
  const where = buildTransactionWhere(queryParams);

  const [total, transactions] = await Promise.all([
    prisma.inventoryTransaction.count({ where }),
    prisma.inventoryTransaction.findMany({
      where,
      include: transactionInclude,
      orderBy: { createdAt: "desc" },
      skip: pagination.skip,
      take: pagination.pageSize,
    }),
  ]);

  res.json({
    transactions: transactions.map(formatTransaction),
    pagination: buildPaginationMeta(total, pagination.page, pagination.pageSize),
  });
}

export async function exportInventory(
  req: Request,
  res: Response,
): Promise<void> {
  const queryParams = parseInventoryQuery(req);
  const where = buildInventoryWhere(queryParams);

  const inventory = await prisma.inventory.findMany({
    where,
    include: inventoryInclude,
    orderBy: { updatedAt: "desc" },
  });

  const csv = toCsv(
    ["Product", "SKU", "Warehouse", "Quantity", "Min Stock", "Last Updated"],
    inventory.map((item) => [
      item.product.name,
      item.product.sku,
      item.warehouse.name,
      item.quantity,
      item.minStockLevel,
      item.updatedAt.toISOString(),
    ]),
  );

  res.setHeader("Content-Type", "text/csv");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="inventory-export.csv"',
  );
  res.send(csv);
}

export async function exportTransactions(
  req: Request,
  res: Response,
): Promise<void> {
  const queryParams = parseTransactionQuery(req);
  const where = buildTransactionWhere(queryParams);

  const transactions = await prisma.inventoryTransaction.findMany({
    where,
    include: transactionInclude,
    orderBy: { createdAt: "desc" },
  });

  const csv = toCsv(
    [
      "Date",
      "Type",
      "Product",
      "SKU",
      "Warehouse",
      "Quantity",
      "User",
      "Notes",
    ],
    transactions.map((tx) => [
      tx.createdAt.toISOString(),
      tx.type,
      tx.product.name,
      tx.product.sku,
      tx.warehouse.name,
      tx.quantity,
      `${tx.user.firstName} ${tx.user.lastName} (${tx.user.email})`,
      tx.notes,
    ]),
  );

  res.setHeader("Content-Type", "text/csv");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="transactions-export.csv"',
  );
  res.send(csv);
}

export async function addStock(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const { productId, warehouseId, quantity, notes } = req.body as StockBody;

  if (!productId || !warehouseId || quantity === undefined) {
    res.status(400).json({
      message: "productId, warehouseId, and quantity are required",
    });
    return;
  }

  const parsedQuantity = parsePositiveQuantity(quantity);
  if (parsedQuantity === null) {
    res.status(400).json({ message: "quantity must be a positive integer" });
    return;
  }

  const validationError = await validateProductAndWarehouse(
    productId,
    warehouseId,
  );
  if (validationError) {
    res.status(400).json({ message: validationError });
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.upsert({
      where: {
        productId_warehouseId: { productId, warehouseId },
      },
      create: { productId, warehouseId, quantity: 0 },
      update: {},
    });

    const updatedInventory = await tx.inventory.update({
      where: { id: inventory.id },
      data: { quantity: { increment: parsedQuantity } },
      include: inventoryInclude,
    });

    const transaction = await tx.inventoryTransaction.create({
      data: {
        inventoryId: inventory.id,
        productId,
        warehouseId,
        userId,
        type: TransactionType.IN,
        quantity: parsedQuantity,
        notes: notes ?? null,
      },
      include: transactionInclude,
    });

    return { inventory: updatedInventory, transaction };
  });

  res.status(201).json({
    inventory: formatInventory(result.inventory),
    transaction: formatTransaction(result.transaction),
  });
}

export async function removeStock(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const { productId, warehouseId, quantity, notes } = req.body as StockBody;

  if (!productId || !warehouseId || quantity === undefined) {
    res.status(400).json({
      message: "productId, warehouseId, and quantity are required",
    });
    return;
  }

  const parsedQuantity = parsePositiveQuantity(quantity);
  if (parsedQuantity === null) {
    res.status(400).json({ message: "quantity must be a positive integer" });
    return;
  }

  const validationError = await validateProductAndWarehouse(
    productId,
    warehouseId,
  );
  if (validationError) {
    res.status(400).json({ message: validationError });
    return;
  }

  const inventory = await prisma.inventory.findUnique({
    where: { productId_warehouseId: { productId, warehouseId } },
  });

  if (!inventory || inventory.quantity < parsedQuantity) {
    res.status(400).json({ message: "Insufficient stock" });
    return;
  }

  const result = await prisma.$transaction(async (tx) => {
    const updatedInventory = await tx.inventory.update({
      where: { id: inventory.id },
      data: { quantity: { decrement: parsedQuantity } },
      include: inventoryInclude,
    });

    const transaction = await tx.inventoryTransaction.create({
      data: {
        inventoryId: inventory.id,
        productId,
        warehouseId,
        userId,
        type: TransactionType.OUT,
        quantity: parsedQuantity,
        notes: notes ?? null,
      },
      include: transactionInclude,
    });

    return { inventory: updatedInventory, transaction };
  });

  notifyLowStockIfNeeded(inventory.quantity, result.inventory);

  res.json({
    inventory: formatInventory(result.inventory),
    transaction: formatTransaction(result.transaction),
  });
}

export async function transferStock(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const { productId, fromWarehouseId, toWarehouseId, quantity, notes } =
    req.body as TransferBody;

  if (!productId || !fromWarehouseId || !toWarehouseId || quantity === undefined) {
    res.status(400).json({
      message:
        "productId, fromWarehouseId, toWarehouseId, and quantity are required",
    });
    return;
  }

  if (fromWarehouseId === toWarehouseId) {
    res.status(400).json({
      message: "Source and destination warehouses must be different",
    });
    return;
  }

  const parsedQuantity = parsePositiveQuantity(quantity);
  if (parsedQuantity === null) {
    res.status(400).json({ message: "quantity must be a positive integer" });
    return;
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    res.status(400).json({ message: "Invalid productId" });
    return;
  }

  const [sourceWarehouse, destWarehouse] = await Promise.all([
    prisma.warehouse.findUnique({ where: { id: fromWarehouseId } }),
    prisma.warehouse.findUnique({ where: { id: toWarehouseId } }),
  ]);

  if (!sourceWarehouse) {
    res.status(400).json({ message: "Invalid fromWarehouseId" });
    return;
  }
  if (!destWarehouse) {
    res.status(400).json({ message: "Invalid toWarehouseId" });
    return;
  }
  if (!sourceWarehouse.isActive || !destWarehouse.isActive) {
    res.status(400).json({ message: "Warehouse is not active" });
    return;
  }

  const sourceInventory = await prisma.inventory.findUnique({
    where: {
      productId_warehouseId: { productId, warehouseId: fromWarehouseId },
    },
  });

  if (!sourceInventory || sourceInventory.quantity < parsedQuantity) {
    res.status(400).json({ message: "Insufficient stock at source warehouse" });
    return;
  }

  const transferNote =
    notes ??
    `Transfer from ${sourceWarehouse.name} to ${destWarehouse.name}`;

  const result = await prisma.$transaction(async (tx) => {
    const updatedSource = await tx.inventory.update({
      where: { id: sourceInventory.id },
      data: { quantity: { decrement: parsedQuantity } },
      include: inventoryInclude,
    });

    const destInventory = await tx.inventory.upsert({
      where: {
        productId_warehouseId: {
          productId,
          warehouseId: toWarehouseId,
        },
      },
      create: { productId, warehouseId: toWarehouseId, quantity: 0 },
      update: {},
    });

    const updatedDest = await tx.inventory.update({
      where: { id: destInventory.id },
      data: { quantity: { increment: parsedQuantity } },
      include: inventoryInclude,
    });

    const sourceTransaction = await tx.inventoryTransaction.create({
      data: {
        inventoryId: sourceInventory.id,
        productId,
        warehouseId: fromWarehouseId,
        userId,
        type: TransactionType.TRANSFER,
        quantity: parsedQuantity,
        notes: `Out: ${transferNote}`,
      },
      include: transactionInclude,
    });

    const destTransaction = await tx.inventoryTransaction.create({
      data: {
        inventoryId: destInventory.id,
        productId,
        warehouseId: toWarehouseId,
        userId,
        type: TransactionType.TRANSFER,
        quantity: parsedQuantity,
        notes: `In: ${transferNote}`,
      },
      include: transactionInclude,
    });

    return {
      sourceInventory: updatedSource,
      destinationInventory: updatedDest,
      transactions: [sourceTransaction, destTransaction],
    };
  });

  notifyLowStockIfNeeded(
    sourceInventory.quantity,
    result.sourceInventory,
  );

  res.json({
    sourceInventory: formatInventory(result.sourceInventory),
    destinationInventory: formatInventory(result.destinationInventory),
    transactions: result.transactions.map(formatTransaction),
  });
}

export async function auditStock(req: Request, res: Response): Promise<void> {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const { productId, warehouseId, actualQuantity, notes } =
    req.body as AuditBody;

  if (!productId || !warehouseId || actualQuantity === undefined) {
    res.status(400).json({
      message: "productId, warehouseId, and actualQuantity are required",
    });
    return;
  }

  const parsedActual = parseNonNegativeQuantity(actualQuantity);
  if (parsedActual === null) {
    res.status(400).json({
      message: "actualQuantity must be a non-negative integer",
    });
    return;
  }

  const validationError = await validateProductAndWarehouse(
    productId,
    warehouseId,
  );
  if (validationError) {
    res.status(400).json({ message: validationError });
    return;
  }

  const existing = await prisma.inventory.findUnique({
    where: { productId_warehouseId: { productId, warehouseId } },
  });

  const currentQuantity = existing?.quantity ?? 0;
  const difference = parsedActual - currentQuantity;

  if (difference === 0) {
    res.status(400).json({
      message: "No adjustment needed — system quantity matches actual count",
      currentQuantity,
      actualQuantity: parsedActual,
    });
    return;
  }

  const auditNote = [
    `Audit: ${currentQuantity} → ${parsedActual}`,
    notes?.trim(),
  ]
    .filter(Boolean)
    .join(". ");

  const result = await prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.upsert({
      where: {
        productId_warehouseId: { productId, warehouseId },
      },
      create: {
        productId,
        warehouseId,
        quantity: parsedActual,
      },
      update: {
        quantity: parsedActual,
      },
      include: inventoryInclude,
    });

    const transaction = await tx.inventoryTransaction.create({
      data: {
        inventoryId: inventory.id,
        productId,
        warehouseId,
        userId,
        type: TransactionType.ADJUSTMENT,
        quantity: Math.abs(difference),
        notes: auditNote,
      },
      include: transactionInclude,
    });

    return { inventory, transaction, previousQuantity: currentQuantity };
  });

  if (difference < 0) {
    notifyLowStockIfNeeded(currentQuantity, result.inventory);
  }

  res.json({
    inventory: formatInventory(result.inventory),
    transaction: formatTransaction(result.transaction),
    previousQuantity: result.previousQuantity,
    actualQuantity: parsedActual,
    adjustment: difference,
  });
}
