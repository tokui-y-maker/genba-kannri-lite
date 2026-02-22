import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validators";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await prisma.dailyReport.findMany({ where: { userId: session.user.id } }));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = reportSchema.parse(await req.json());
  return NextResponse.json(
    await prisma.dailyReport.create({
      data: {
        ...body,
        userId: session.user.id,
        workDate: new Date(body.workDate),
        startTime: body.startTime ? new Date(`${body.workDate}T${body.startTime}`) : null,
        endTime: body.endTime ? new Date(`${body.workDate}T${body.endTime}`) : null
      }
    })
  );
}
