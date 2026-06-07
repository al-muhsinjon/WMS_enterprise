"use client";

import { PERMISSIONS } from "@/config/roles";
import { RoleGuard } from "@/features/auth/components/role-guard";
import { UserList } from "@/features/users/components/user-list";

export default function UsersPage() {
  return (
    <RoleGuard
      permissions={[PERMISSIONS.USERS_MANAGE]}
      fallback={
        <p className="text-sm text-muted-foreground">
          You do not have permission to manage users.
        </p>
      }
    >
      <UserList />
    </RoleGuard>
  );
}
