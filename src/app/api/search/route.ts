import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, requireUser } from "@/lib/api";

export async function GET(req: NextRequest) {
  try {
    await requireUser(req);
    const query = req.nextUrl.searchParams.get("q")?.trim();
    const type = req.nextUrl.searchParams.get("type");
    const sort = req.nextUrl.searchParams.get("sort") ?? "relevance";
    if (!query) return NextResponse.json([]);
    const [regulations, tasks, departments, users, logs] = await Promise.all([
      prisma.regulation.findMany({
        where: { OR: [{ title: { contains: query, mode: "insensitive" } }, { summary: { contains: query, mode: "insensitive" } }] },
        take: 5
      }),
      prisma.task.findMany({
        where: { OR: [{ title: { contains: query, mode: "insensitive" } }, { description: { contains: query, mode: "insensitive" } }] },
        take: 5
      }),
      prisma.department.findMany({
        where: { name: { contains: query, mode: "insensitive" } },
        take: 5
      }),
      prisma.user.findMany({
        where: { OR: [{ name: { contains: query, mode: "insensitive" } }, { email: { contains: query, mode: "insensitive" } }] },
        take: 5
      }),
      prisma.auditLog.findMany({
        where: { action: { contains: query, mode: "insensitive" } },
        take: 5
      })
    ]);
    let results = [
      ...regulations.map((item) => ({ type: "Regulation", id: item.id, title: item.title })),
      ...tasks.map((item) => ({ type: "Task", id: item.id, title: item.title })),
      ...departments.map((item) => ({ type: "Department", id: item.id, title: item.name })),
      ...users.map((item) => ({ type: "User", id: item.id, title: item.name })),
      ...logs.map((item) => ({ type: "Audit", id: item.id, title: item.action }))
    ];
    if (type && type !== "All") results = results.filter((item) => item.type === type);
    if (sort === "alphabetical") results = results.sort((left, right) => left.title.localeCompare(right.title));
    return NextResponse.json(results);
  } catch (error) {
    return handleApiError(error);
  }
}
