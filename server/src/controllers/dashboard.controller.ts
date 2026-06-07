import type { Request, Response } from "express";
import { LOW_STOCK_THRESHOLD } from "../config/inventory.js";
import { prisma } from "../lib/prisma.js";

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push(date.toISOString().slice(0, 10));
  }
  return days;
}

export async function getDashboardStats(
  _req: Request,
  res: Response,
): Promise<void> {
  const last7Days = getLast7Days();
  const startDate = new Date(last7Days[0]!);
  startDate.setHours(0, 0, 0, 0);

  const [
    totalProducts,
    totalWarehouses,
    inventoryAggregate,
    lowStockItems,
    recentTransactions,
    transactionsLast7Days,
    warehouseDistribution,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.warehouse.count({ where: { isActive: true } }),
    prisma.inventory.aggregate({ _sum: { quantity: true }, _count: true }),
    prisma.inventory.findMany({
      where: { quantity: { lte: LOW_STOCK_THRESHOLD } },
      include: {
        product: { select: { id: true, name: true, sku: true } },
        warehouse: { select: { id: true, name: true } },
      },
      orderBy: { quantity: "asc" },
      take: 10,
    }),
    prisma.inventoryTransaction.findMany({
      include: {
        product: { select: { id: true, name: true, sku: true } },
        warehouse: { select: { id: true, name: true } },
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.inventoryTransaction.findMany({
      where: { createdAt: { gte: startDate } },
      select: {
        type: true,
        quantity: true,
        createdAt: true,
        notes: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.inventory.groupBy({
      by: ["warehouseId"],
      _sum: { quantity: true },
    }),
  ]);

  const warehouseIds = warehouseDistribution.map((w) => w.warehouseId);
  const warehouses = await prisma.warehouse.findMany({
    where: { id: { in: warehouseIds } },
    select: { id: true, name: true },
  });
  const warehouseNameMap = new Map(warehouses.map((w) => [w.id, w.name]));

  const stockMovement = last7Days.map((date) => {
    const dayTransactions = transactionsLast7Days.filter(
      (tx) => tx.createdAt.toISOString().slice(0, 10) === date,
    );

    let stockIn = 0;
    let stockOut = 0;
    let transfers = 0;

    for (const tx of dayTransactions) {
      if (tx.type === "IN") stockIn += tx.quantity;
      else if (tx.type === "OUT") stockOut += tx.quantity;
      else if (tx.type === "TRANSFER") {
        if (tx.notes?.startsWith("In:")) stockIn += tx.quantity;
        else transfers += tx.quantity;
      }
    }

    return {
      date,
      label: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
      stockIn,
      stockOut,
      transfers,
    };
  });

  let runningTotal = inventoryAggregate._sum.quantity ?? 0;
  const inventoryGrowth = [...last7Days].reverse().map((date) => {
    const dayTransactions = transactionsLast7Days.filter(
      (tx) => tx.createdAt.toISOString().slice(0, 10) === date,
    );

    let dayNet = 0;
    for (const tx of dayTransactions) {
      if (tx.type === "IN") dayNet += tx.quantity;
      else if (tx.type === "OUT") dayNet -= tx.quantity;
      else if (tx.type === "TRANSFER") {
        dayNet += tx.notes?.startsWith("In:") ? tx.quantity : -tx.quantity;
      }
    }

    const total = runningTotal;
    runningTotal -= dayNet;

    return {
      date,
      label: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      total,
      netChange: dayNet,
    };
  }).reverse();

  res.json({
    stats: {
      totalProducts,
      totalWarehouses,
      totalInventory: inventoryAggregate._sum.quantity ?? 0,
      inventoryRecords: inventoryAggregate._count,
      lowStockCount: lowStockItems.length,
      lowStockThreshold: LOW_STOCK_THRESHOLD,
    },
    lowStockProducts: lowStockItems.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      product: item.product,
      warehouse: item.warehouse,
    })),
    recentTransactions: recentTransactions.map((tx) => ({
      id: tx.id,
      type: tx.type,
      quantity: tx.quantity,
      notes: tx.notes,
      createdAt: tx.createdAt,
      product: tx.product,
      warehouse: tx.warehouse,
      user: tx.user,
    })),
    charts: {
      inventoryGrowth,
      stockMovement,
      warehouseDistribution: warehouseDistribution.map((item) => ({
        warehouseId: item.warehouseId,
        warehouseName:
          warehouseNameMap.get(item.warehouseId) ?? "Unknown Warehouse",
        quantity: item._sum.quantity ?? 0,
      })),
    },
  });
}
