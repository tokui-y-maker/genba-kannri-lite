import { prisma } from "@/lib/prisma";

export async function canAccessProject(userId: string, role: string, projectId: string) {
  if (role === "ADMIN") return true;
  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } }
  });
  return !!member;
}
