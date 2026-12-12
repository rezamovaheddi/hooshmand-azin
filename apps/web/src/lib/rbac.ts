import { db } from "@/lib/db";

export const ROLES = {
  SYSTEM_ADMIN: "SystemAdmin",
  SELLER: "Seller",
  CONTENT_MANAGER: "ContentManager",
} as const;

export const PERMISSIONS = {
  USERS_MANAGE: "users.manage",
  PRODUCTS_READ: "products.read",
  PRODUCTS_REQUEST: "products.request",
  PRODUCTS_APPROVE: "products.approve",
  CONTACTS_READ: "contacts.read",
  CONTENT_READ: "content.read",
  CONTENT_REQUEST: "content.request",
  CONTENT_APPROVE: "content.approve",
  MEDIA_MANAGE: "media.manage",
  AUDIT_READ: "audit.read",
} as const;

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  [ROLES.SYSTEM_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.SELLER]: [PERMISSIONS.PRODUCTS_READ, PERMISSIONS.PRODUCTS_REQUEST, PERMISSIONS.CONTACTS_READ],
  [ROLES.CONTENT_MANAGER]: [PERMISSIONS.CONTENT_READ, PERMISSIONS.CONTENT_REQUEST, PERMISSIONS.MEDIA_MANAGE],
};

export async function ensureAccessControl(tx = db) {
  const permissions = Object.values(PERMISSIONS);
  for (const key of permissions) {
    await tx.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: key },
    });
  }
  for (const [name, keys] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await tx.role.upsert({
      where: { name },
      update: { permissions: JSON.stringify(keys) },
      create: { name, permissions: JSON.stringify(keys) },
    });
    for (const key of keys) {
      const permission = await tx.permission.findUniqueOrThrow({ where: { key }, select: { id: true } });
      await tx.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
        update: {},
        create: { roleId: role.id, permissionId: permission.id },
      });
    }
  }
}

export function roleCan(roleName: string, permission: string): boolean {
  return roleName === ROLES.SYSTEM_ADMIN || (ROLE_PERMISSIONS[roleName] ?? []).includes(permission);
}
