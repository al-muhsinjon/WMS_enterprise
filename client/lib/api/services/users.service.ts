import { BaseService } from "./base.service";

export interface SystemUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  roleName: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemRole {
  id: string;
  name: string;
  description: string | null;
}

export class UsersService extends BaseService {
  getAll() {
    return this.get<{ users: SystemUser[] }>("/api/users");
  }

  getRoles() {
    return this.get<{ roles: SystemRole[] }>("/api/users/roles");
  }

  updateRole(userId: string, roleName: string) {
    return this.patch<{ user: SystemUser }>(`/api/users/${userId}/role`, {
      roleName,
    });
  }
}
