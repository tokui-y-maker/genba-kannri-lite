import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  const user = await requireUser();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const projectFilter = user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } };

  const todaySchedules = await prisma.schedule.findMany({
    where: { startAt: { gte: todayStart, lt: todayEnd }, project: projectFilter as any },
    include: { project: true },
    orderBy: { startAt: "asc" }
  });

  const overdueProjects = await prisma.project.findMany({
    where: {
      ...projectFilter,
      plannedCompletionDate: { lt: new Date() },
      completedDate: null
    },
    include: { customer: true },
    orderBy: { plannedCompletionDate: "asc" }
  });

  return (
    <main className="container-page space-y-6">
      <h1 className="text-2xl font-bold">ダッシュボード</h1>
      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-lg font-semibold">今日の予定</h2>
        <ul className="space-y-2 text-sm">
          {todaySchedules.map((s) => (
            <li key={s.id}>
              <Link href={`/schedules/${s.id}`} className="text-blue-600 underline">
                {s.title}
              </Link>{" "}
              ({new Date(s.startAt).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}) - {s.project.name}
            </li>
          ))}
          {todaySchedules.length === 0 && <li>予定なし</li>}
        </ul>
      </section>

      <section className="rounded-lg bg-white p-4 shadow">
        <h2 className="mb-3 text-lg font-semibold text-red-600">期限超過案件</h2>
        <ul className="space-y-2 text-sm">
          {overdueProjects.map((p) => (
            <li key={p.id} className="text-red-600">
              <Link href={`/projects/${p.id}`} className="underline">
                {p.name}
              </Link>{" "}
              - {p.customer.name}
            </li>
          ))}
          {overdueProjects.length === 0 && <li>なし</li>}
        </ul>
      </section>
    </main>
  );
}
