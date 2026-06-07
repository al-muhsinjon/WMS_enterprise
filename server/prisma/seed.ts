import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { TransactionType } from "../src/generated/prisma/enums.js";
import { PrismaClient } from "../src/generated/prisma/client.js";

const pool = new Pool({ connectionString: process.env["DATABASE_URL"] });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "Password123!";
const SALT_ROUNDS = 10;

const ROLES = [
  { name: "admin", description: "Full system access — all permissions" },
  {
    name: "manager",
    description: "Manage products, inventory, and warehouse operations",
  },
  { name: "user", description: "View-only access to dashboard and catalog" },
] as const;

const DEMO_USERS = [
  {
    email: "admin@wms.local",
    firstName: "System",
    lastName: "Admin",
    role: "admin",
  },
  {
    email: "manager@wms.local",
    firstName: "Warehouse",
    lastName: "Manager",
    role: "manager",
  },
  {
    email: "user@wms.local",
    firstName: "Warehouse",
    lastName: "User",
    role: "user",
  },
];

const CATEGORIES = [
  { name: "Electronics", description: "Electronic devices and accessories" },
  { name: "Furniture", description: "Office and warehouse furniture" },
  { name: "Clothing", description: "Apparel and textiles" },
  { name: "Food & Beverage", description: "Consumable goods" },
  { name: "Tools", description: "Hardware and maintenance tools" },
];

const WAREHOUSES = [
  {
    name: "Main Warehouse",
    address: "100 Industrial Blvd",
    city: "Tashkent",
    country: "Uzbekistan",
  },
  {
    name: "North Distribution Center",
    address: "45 Logistics Park",
    city: "Samarkand",
    country: "Uzbekistan",
  },
  {
    name: "South Storage Facility",
    address: "22 Storage Lane",
    city: "Bukhara",
    country: "Uzbekistan",
  },
];

const PRODUCTS = [
  { sku: "ELEC-001", name: "Laptop Pro 15", price: 1299.99, category: "Electronics" },
  { sku: "ELEC-002", name: "Wireless Mouse", price: 29.99, category: "Electronics" },
  { sku: "ELEC-003", name: "USB-C Hub", price: 49.99, category: "Electronics" },
  { sku: "FURN-001", name: "Office Desk", price: 349.99, category: "Furniture" },
  { sku: "FURN-002", name: "Ergonomic Chair", price: 249.99, category: "Furniture" },
  { sku: "FURN-003", name: "Metal Shelving Unit", price: 189.99, category: "Furniture" },
  { sku: "CLTH-001", name: "Safety Vest", price: 19.99, category: "Clothing" },
  { sku: "CLTH-002", name: "Work Gloves (Pack)", price: 14.99, category: "Clothing" },
  { sku: "FOOD-001", name: "Bottled Water (24pk)", price: 8.99, category: "Food & Beverage" },
  { sku: "TOOL-001", name: "Cordless Drill", price: 89.99, category: "Tools" },
  { sku: "TOOL-002", name: "Toolbox Set", price: 59.99, category: "Tools" },
  { sku: "ELEC-004", name: "27\" Monitor", price: 399.99, category: "Electronics" },
];

async function main() {
  console.log("Seeding roles...");
  const roleMap = new Map<string, string>();
  for (const role of ROLES) {
    const record = await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
    roleMap.set(role.name, record.id);
  }

  console.log("Seeding demo users...");
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);
  let adminUserId = "";

  for (const demoUser of DEMO_USERS) {
    const roleId = roleMap.get(demoUser.role);
    if (!roleId) continue;

    const user = await prisma.user.upsert({
      where: { email: demoUser.email },
      update: {
        firstName: demoUser.firstName,
        lastName: demoUser.lastName,
        roleId,
        password: hashedPassword,
      },
      create: {
        email: demoUser.email,
        firstName: demoUser.firstName,
        lastName: demoUser.lastName,
        roleId,
        password: hashedPassword,
      },
    });

    if (demoUser.role === "admin") {
      adminUserId = user.id;
    }
  }

  console.log("Seeding categories...");
  const categoryMap = new Map<string, string>();
  for (const category of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { name: category.name },
      update: { description: category.description },
      create: category,
    });
    categoryMap.set(category.name, record.id);
  }

  console.log("Seeding warehouses...");
  const warehouseMap = new Map<string, string>();
  for (const warehouse of WAREHOUSES) {
    const record = await prisma.warehouse.upsert({
      where: { name: warehouse.name },
      update: warehouse,
      create: { ...warehouse, isActive: true },
    });
    warehouseMap.set(warehouse.name, record.id);
  }

  console.log("Seeding products...");
  const productMap = new Map<string, string>();
  for (const product of PRODUCTS) {
    const categoryId = categoryMap.get(product.category);
    if (!categoryId) continue;

    const record = await prisma.product.upsert({
      where: { sku: product.sku },
      update: {
        name: product.name,
        price: product.price,
        categoryId,
      },
      create: {
        sku: product.sku,
        name: product.name,
        price: product.price,
        categoryId,
      },
    });
    productMap.set(product.sku, record.id);
  }

  console.log("Seeding inventory...");
  const inventorySeed = [
    { sku: "ELEC-001", warehouse: "Main Warehouse", qty: 45 },
    { sku: "ELEC-002", warehouse: "Main Warehouse", qty: 120 },
    { sku: "ELEC-003", warehouse: "Main Warehouse", qty: 8 },
    { sku: "ELEC-004", warehouse: "Main Warehouse", qty: 22 },
    { sku: "FURN-001", warehouse: "Main Warehouse", qty: 15 },
    { sku: "FURN-002", warehouse: "North Distribution Center", qty: 30 },
    { sku: "FURN-003", warehouse: "North Distribution Center", qty: 12 },
    { sku: "CLTH-001", warehouse: "South Storage Facility", qty: 200 },
    { sku: "CLTH-002", warehouse: "South Storage Facility", qty: 150 },
    { sku: "FOOD-001", warehouse: "South Storage Facility", qty: 5 },
    { sku: "TOOL-001", warehouse: "Main Warehouse", qty: 18 },
    { sku: "TOOL-002", warehouse: "North Distribution Center", qty: 25 },
  ];

  for (const item of inventorySeed) {
    const productId = productMap.get(item.sku);
    const warehouseId = warehouseMap.get(item.warehouse);
    if (!productId || !warehouseId) continue;

    await prisma.inventory.upsert({
      where: {
        productId_warehouseId: { productId, warehouseId },
      },
      update: { quantity: item.qty },
      create: {
        productId,
        warehouseId,
        quantity: item.qty,
        minStockLevel: 10,
      },
    });
  }

  if (adminUserId) {
    console.log("Seeding sample transactions...");
    const mainWarehouseId = warehouseMap.get("Main Warehouse");
    const laptopId = productMap.get("ELEC-001");

    if (mainWarehouseId && laptopId) {
      const inventory = await prisma.inventory.findUnique({
        where: {
          productId_warehouseId: {
            productId: laptopId,
            warehouseId: mainWarehouseId,
          },
        },
      });

      if (inventory) {
        const existingTx = await prisma.inventoryTransaction.count();
        if (existingTx === 0) {
          await prisma.inventoryTransaction.createMany({
            data: [
              {
                inventoryId: inventory.id,
                productId: laptopId,
                warehouseId: mainWarehouseId,
                userId: adminUserId,
                type: TransactionType.IN,
                quantity: 50,
                notes: "Initial stock receipt",
              },
              {
                inventoryId: inventory.id,
                productId: laptopId,
                warehouseId: mainWarehouseId,
                userId: adminUserId,
                type: TransactionType.OUT,
                quantity: 5,
                notes: "Customer order fulfillment",
              },
            ],
          });
        }
      }
    }
  }

  console.log("\n========== SEED COMPLETE ==========");
  console.log("Demo accounts (password for all: Password123!):");
  console.log("  admin@wms.local   → Administrator");
  console.log("  manager@wms.local → Warehouse Manager");
  console.log("  user@wms.local    → Warehouse User");
  console.log(`\nProducts: ${productMap.size} | Warehouses: ${warehouseMap.size}`);
  console.log("Log out and log in again to refresh permissions.");
  console.log("===================================\n");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
