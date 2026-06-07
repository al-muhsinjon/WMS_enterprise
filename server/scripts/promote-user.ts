/**
 * Promote a user to admin or manager role.
 * Usage: npx tsx scripts/promote-user.ts <email> [admin|manager]
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const email = process.argv[2];
const targetRole = (process.argv[3] ?? "admin") as "admin" | "manager";

if (!email) {
  console.error("Usage: npx tsx scripts/promote-user.ts <email> [admin|manager]");
  process.exit(1);
}

if (!["admin", "manager"].includes(targetRole)) {
  console.error('Role must be "admin" or "manager"');
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env["DATABASE_URL"] });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const role = await prisma.role.findUnique({ where: { name: targetRole } });
  if (!role) {
    console.error(`Role "${targetRole}" not found. Run: npm run db:seed`);
    process.exit(1);
  }

  const user = await prisma.user.update({
    where: { email: email.trim().toLowerCase() },
    data: { roleId: role.id },
    include: { role: true },
  });

  console.log(`User ${user.email} promoted to "${user.role.name}".`);
  console.log("Log out and log in again to apply new permissions.");
}

main()
  .catch((error) => {
    console.error("Promotion failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
