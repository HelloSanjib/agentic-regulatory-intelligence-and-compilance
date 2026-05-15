import { NextResponse, type NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, getUserFromRequest } from "@/lib/auth";
import { CSRF_COOKIE_NAME } from "@/lib/csrf";
import { enforceRequestGuards, handleApiError } from "@/lib/api";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "logout");
    const user = await getUserFromRequest(req);
    if (user) {
      await logAudit({
        actorId: user.id,
        action: "LOGOUT",
        entityType: "USER",
        entityId: user.id,
        req
      });
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(AUTH_COOKIE_NAME);
    response.cookies.delete(CSRF_COOKIE_NAME);
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
