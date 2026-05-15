import { describe, expect, it } from "vitest";
import { hasPermission } from "@/lib/permissions";

describe("permissions", () => {
  it("grants super admin access to every action", () => {
    expect(hasPermission("SUPER_ADMIN", "admin:write")).toBe(true);
  });

  it("prevents employees from audit access", () => {
    expect(hasPermission("EMPLOYEE", "audit:read")).toBe(false);
  });
});
