"use client";

import { Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorFallback } from "@/components/shared/error-fallback";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_LABELS } from "@/config/roles";
import { useRoles, useUserMutations, useUsers } from "../hooks/use-users";

export function UserList() {
  const { data: users, isLoading, isError, refetch } = useUsers();
  const { data: roles } = useRoles();
  const { updateRole } = useUserMutations();

  if (isError) return <ErrorFallback onRetry={() => void refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Assign roles and manage access for all system users."
      />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : !users?.length ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Registered users will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">
                    {user.firstName} {user.lastName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {user.email}
                  </td>
                  <td className="px-4 py-3">
                    <Select
                      value={user.roleName}
                      disabled={updateRole.isPending}
                      onChange={(e) =>
                        updateRole.mutate({
                          userId: user.id,
                          roleName: e.target.value,
                        })
                      }
                      className="w-44"
                    >
                      {roles?.map((role) => (
                        <option key={role.id} value={role.name}>
                          {ROLE_LABELS[role.name as keyof typeof ROLE_LABELS] ??
                            role.name}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="rounded-lg border bg-muted/30 p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Role permissions</p>
        <ul className="mt-2 space-y-1">
          <li>
            <Badge variant="default" className="mr-2">
              Admin
            </Badge>
            Full access — products, inventory, warehouses, users
          </li>
          <li>
            <Badge variant="secondary" className="mr-2">
              Manager
            </Badge>
            Manage products and inventory
          </li>
          <li>
            <Badge variant="outline" className="mr-2">
              User
            </Badge>
            View-only access
          </li>
        </ul>
      </div>
    </div>
  );
}
