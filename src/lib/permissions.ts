import { RoleName } from "@prisma/client";

export const rolePermissions: Record<RoleName, string[]> = {
  SUPER_ADMIN: ["*"],
  COMPLIANCE_OFFICER: [
    "dashboard:read",
    "regulations:read",
    "regulations:write",
    "tasks:read",
    "tasks:write",
    "tasks:approve",
    "audit:read",
    "assistant:use",
    "analytics:read",
    "departments:read"
  ],
  RISK_MANAGER: [
    "dashboard:read",
    "regulations:read",
    "tasks:read",
    "tasks:write",
    "analytics:read",
    "assistant:use",
    "departments:read"
  ],
  AUDITOR: ["dashboard:read", "regulations:read", "tasks:read", "audit:read", "analytics:read"],
  DEPARTMENT_HEAD: [
    "dashboard:read",
    "regulations:read",
    "tasks:read",
    "tasks:write",
    "tasks:approve",
    "assistant:use",
    "departments:read"
  ],
  EMPLOYEE: ["dashboard:read", "regulations:read", "tasks:read", "tasks:write", "assistant:use"]
};

export function hasPermission(role: RoleName, permission: string) {
  return rolePermissions[role].includes("*") || rolePermissions[role].includes(permission);
}
