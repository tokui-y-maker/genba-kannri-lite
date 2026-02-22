import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET(_: Request, { params }: { params: { id: string } }) { return NextResponse.json(await prisma.dailyReport.findUnique({ where: { id: params.id } })); }
export async function PUT(req: Request, { params }: { params: { id: string } }) { return NextResponse.json(await prisma.dailyReport.update({ where: { id: params.id }, data: await req.json() })); }
export async function DELETE(_: Request, { params }: { params: { id: string } }) { await prisma.dailyReport.delete({ where: { id: params.id } }); return NextResponse.json({ ok: true }); }
