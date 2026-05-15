import { NextResponse, type NextRequest } from "next/server";
import { enforceRequestGuards, handleApiError, requireUser } from "@/lib/api";
import { runSlaSweep } from "@/lib/workflow";

export async function POST(req: NextRequest) {
  try {
    enforceRequestGuards(req, "workflow-sweep");
    await requireUser(req, "tasks:write");
    const updated = await runSlaSweep();
    return NextResponse.json({ updated });
  } catch (error) {
    return handleApiError(error);
  }
}
