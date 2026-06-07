import type { NextFunction, Request, Response } from "express";

const ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: [
    "dashboard:view",
    "products:view",
    "products:manage",
    "inventory:view",
    "inventory:manage",
    "transactions:view",
    "warehouses:view",
    "warehouses:manage",
    "users:manage",
  ],
  manager: [
    "dashboard:view",
    "products:view",
    "products:manage",
    "inventory:view",
    "inventory:manage",
    "transactions:view",
    "warehouses:view",
  ],
  user: [
    "dashboard:view",
    "products:view",
    "inventory:view",
    "transactions:view",
  ],
};

function normalizeRole(roleName: string | undefined): string {
  const role = roleName?.toLowerCase();
  return role && role in ROLE_PERMISSIONS ? role : "user";
}

function hasPermission(roleName: string | undefined, permission: string): boolean {
  const role = normalizeRole(roleName);
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    if (!hasPermission(req.user.roleName, permission)) {
      res.status(403).json({ message: "Insufficient permissions" });
      return;
    }

    next();
  };
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const userRole = normalizeRole(req.user.roleName);
    if (!roles.includes(userRole)) {
      res.status(403).json({ message: "Insufficient permissions" });
      return;
    }

    next();
  };
}
