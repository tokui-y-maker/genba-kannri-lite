import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.photo.deleteMany();
  await prisma.dailyReport.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);
  const admin = await prisma.user.create({ data: { name: "管理者", email: "admin@example.com", role: UserRole.ADMIN, passwordHash } });
  const member = await prisma.user.create({ data: { name: "担当者", email: "worker@example.com", role: UserRole.MEMBER, passwordHash } });

  const customer = await prisma.customer.create({ data: { name: "山田建設", phone: "03-0000-0000", address: "東京都港区" } });
  const project = await prisma.project.create({
    data: {
      customerId: customer.id,
      name: "外壁補修工事",
      address: "東京都港区芝公園1-1-1",
      status: "IN_PROGRESS",
      plannedCompletionDate: new Date(Date.now() - 86400000),
      createdById: admin.id
    }
  });

  await prisma.projectMember.createMany({ data: [{ projectId: project.id, userId: admin.id }, { projectId: project.id, userId: member.id }] });

  const schedule = await prisma.schedule.create({
    data: {
      projectId: project.id,
      title: "足場点検",
      startAt: new Date(),
      endAt: new Date(Date.now() + 60 * 60 * 1000),
      address: project.address,
      isConfirmed: true,
      createdById: member.id
    }
  });

  await prisma.dailyReport.create({
    data: {
      projectId: project.id,
      userId: member.id,
      workDate: new Date(),
      workContent: `予定:${schedule.title}に基づき安全確認を実施`,
      breakMinutes: 60
    }
  });
}

main().finally(() => prisma.$disconnect());
