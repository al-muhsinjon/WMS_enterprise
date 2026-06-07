import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

interface UpdateUserRoleBody {
  roleId?: string;
  roleName?: string;
}

function formatUser(user: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  createdAt: Date;
  updatedAt: Date;
  role: { id: string; name: string };
}) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roleId: user.roleId,
    roleName: user.role.name,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function getUsers(_req: Request, res: Response): Promise<void> {
  const users = await prisma.user.findMany({
    include: { role: true },
    orderBy: { createdAt: "desc" },
  });

  res.json({ users: users.map(formatUser) });
}

export async function updateUserRole(
  req: Request,
  res: Response,
): Promise<void> {
  const id = req.params["id"];
  if (!id || typeof id !== "string") {
    res.status(400).json({ message: "User id is required" });
    return;
  }

  const { roleId, roleName } = req.body as UpdateUserRoleBody;

  if (!roleId && !roleName) {
    res.status(400).json({ message: "roleId or roleName is required" });
    return;
  }

  const role = roleId
    ? await prisma.role.findUnique({ where: { id: roleId } })
    : await prisma.role.findUnique({
        where: { name: roleName!.trim().toLowerCase() },
      });

  if (!role) {
    res.status(400).json({ message: "Invalid role" });
    return;
  }

  if (req.user?.sub === id && role.name !== "admin") {
    res.status(400).json({
      message: "You cannot remove your own admin privileges",
    });
    return;
  }

  const user = await prisma.user.update({
    where: { id },
    data: { roleId: role.id },
    include: { role: true },
  });

  res.json({ user: formatUser(user) });
}

export async function getRoles(_req: Request, res: Response): Promise<void> {
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
  });

  res.json({ roles });
}
