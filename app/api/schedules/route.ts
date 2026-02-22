import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scheduleSchema } from "@/lib/validators";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const where = session.user.role === "ADMIN" ? {} : { project: { members: { some: { userId: session.user.id } } } };
  return NextResponse.json(await prisma.schedule.findMany({ where: where as any }));
}
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = scheduleSchema.parse(await req.json());
  return NextResponse.json(
    await prisma.schedule.create({
      data: {
        ...body,
        startAt: new Date(body.startAt),
        endAt: new Date(body.endAt),
        createdById: session.user.id
      }
    })
  );
}
