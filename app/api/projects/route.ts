import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validators";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const where = session.user.role === "ADMIN" ? {} : { members: { some: { userId: session.user.id } } };
  const items = await prisma.project.findMany({ where: where as any, include: { customer: true } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = projectSchema.parse(await req.json());
  const item = await prisma.project.create({
    data: { ...body, createdById: session.user.id, members: { create: [{ userId: session.user.id }] } }
  });
  return NextResponse.json(item);
}
