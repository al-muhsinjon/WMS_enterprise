import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

interface WarehouseBody {
  name?: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  isActive?: boolean;
}

function formatWarehouse(warehouse: {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  country: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: warehouse.id,
    name: warehouse.name,
    address: warehouse.address,
    city: warehouse.city,
    country: warehouse.country,
    isActive: warehouse.isActive,
    createdAt: warehouse.createdAt,
    updatedAt: warehouse.updatedAt,
  };
}

export async function getWarehouses(req: Request, res: Response): Promise<void> {
  const includeInactive = req.query["includeInactive"] === "true";

  const warehouses = await prisma.warehouse.findMany({
    ...(includeInactive ? {} : { where: { isActive: true } }),
    orderBy: { name: "asc" },
  });

  res.json({ warehouses: warehouses.map(formatWarehouse) });
}

export async function createWarehouse(
  req: Request,
  res: Response,
): Promise<void> {
  const { name, address, city, country, isActive } = req.body as WarehouseBody;

  if (!name?.trim()) {
    res.status(400).json({ message: "name is required" });
    return;
  }

  const existing = await prisma.warehouse.findUnique({
    where: { name: name.trim() },
  });

  if (existing) {
    res.status(409).json({ message: "Warehouse name already exists" });
    return;
  }

  const warehouse = await prisma.warehouse.create({
    data: {
      name: name.trim(),
      address: address?.trim() || null,
      city: city?.trim() || null,
      country: country?.trim() || null,
      isActive: isActive ?? true,
    },
  });

  res.status(201).json({ warehouse: formatWarehouse(warehouse) });
}

export async function updateWarehouse(
  req: Request,
  res: Response,
): Promise<void> {
  const id = req.params["id"];
  if (!id || typeof id !== "string") {
    res.status(400).json({ message: "Warehouse id is required" });
    return;
  }

  const { name, address, city, country, isActive } = req.body as WarehouseBody;

  const existing = await prisma.warehouse.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ message: "Warehouse not found" });
    return;
  }

  if (name && name.trim() !== existing.name) {
    const duplicate = await prisma.warehouse.findUnique({
      where: { name: name.trim() },
    });
    if (duplicate) {
      res.status(409).json({ message: "Warehouse name already exists" });
      return;
    }
  }

  const warehouse = await prisma.warehouse.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(address !== undefined && { address: address?.trim() || null }),
      ...(city !== undefined && { city: city?.trim() || null }),
      ...(country !== undefined && { country: country?.trim() || null }),
      ...(isActive !== undefined && { isActive }),
    },
  });

  res.json({ warehouse: formatWarehouse(warehouse) });
}

export async function deleteWarehouse(
  req: Request,
  res: Response,
): Promise<void> {
  const id = req.params["id"];
  if (!id || typeof id !== "string") {
    res.status(400).json({ message: "Warehouse id is required" });
    return;
  }

  const inventoryCount = await prisma.inventory.count({ where: { warehouseId: id } });
  if (inventoryCount > 0) {
    res.status(400).json({
      message: "Cannot delete warehouse with existing inventory. Deactivate it instead.",
    });
    return;
  }

  await prisma.warehouse.delete({ where: { id } });
  res.json({ message: "Warehouse deleted" });
}
