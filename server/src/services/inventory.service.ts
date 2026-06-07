import type { Prisma } from "../generated/prisma/client.js";
import { TransactionType } from "../generated/prisma/enums.js";
import { LOW_STOCK_THRESHOLD } from "../config/inventory.js";

export interface PaginationParams {
  page: number;
  pageSize: number;
  skip: number;
}

export interface InventoryQueryParams {
  search?: string | undefined;
  warehouseId?: string | undefined;
  productId?: string | undefined;
  lowStock?: boolean | undefined;
}

export interface TransactionQueryParams {
  search?: string | undefined;
  warehouseId?: string | undefined;
  productId?: string | undefined;
  type?: string | undefined;
  dateFrom?: string | undefined;
  dateTo?: string | undefined;
}

export function parseQueryInt(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function parsePagination(query: Record<string, unknown>): PaginationParams {
  const page = parseQueryInt(query["page"], 1);
  const pageSize = Math.min(parseQueryInt(query["pageSize"], 10), 100);
  return { page, pageSize, skip: (page - 1) * pageSize };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  pageSize: number,
) {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export function buildInventoryWhere(
  params: InventoryQueryParams,
): Prisma.InventoryWhereInput {
  const search = params.search?.trim();
  const warehouseId = params.warehouseId?.trim();
  const productId = params.productId?.trim();

  return {
    ...(warehouseId && { warehouseId }),
    ...(productId && { productId }),
    ...(params.lowStock && { quantity: { lte: LOW_STOCK_THRESHOLD } }),
    ...(search && {
      product: {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { sku: { contains: search, mode: "insensitive" } },
        ],
      },
    }),
  };
}

export function buildTransactionWhere(
  params: TransactionQueryParams,
): Prisma.InventoryTransactionWhereInput {
  const search = params.search?.trim();
  const warehouseId = params.warehouseId?.trim();
  const productId = params.productId?.trim();
  const type = params.type?.trim().toUpperCase();

  const validTypes = Object.values(TransactionType);
  const typeFilter =
    type && validTypes.includes(type as TransactionType)
      ? (type as TransactionType)
      : undefined;

  const dateFrom = params.dateFrom ? new Date(params.dateFrom) : undefined;
  const dateTo = params.dateTo ? new Date(params.dateTo) : undefined;

  return {
    ...(warehouseId && { warehouseId }),
    ...(productId && { productId }),
    ...(typeFilter && { type: typeFilter }),
    ...(search && {
      OR: [
        {
          product: {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { sku: { contains: search, mode: "insensitive" } },
            ],
          },
        },
        { notes: { contains: search, mode: "insensitive" } },
        {
          user: {
            OR: [
              { email: { contains: search, mode: "insensitive" } },
              { firstName: { contains: search, mode: "insensitive" } },
              { lastName: { contains: search, mode: "insensitive" } },
            ],
          },
        },
      ],
    }),
    ...((dateFrom || dateTo) && {
      createdAt: {
        ...(dateFrom && !Number.isNaN(dateFrom.getTime()) && { gte: dateFrom }),
        ...(dateTo && !Number.isNaN(dateTo.getTime()) && { lte: dateTo }),
      },
    }),
  };
}

export function escapeCsvValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(headers: string[], rows: (string | number | null)[][]): string {
  const lines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => row.map(escapeCsvValue).join(",")),
  ];
  return lines.join("\n");
}
