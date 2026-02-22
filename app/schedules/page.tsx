import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { scheduleSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";

async function createSchedule(formData: FormData) {
  "use server";
  const user = await requireUser();
  const data = scheduleSchema.parse(Object.fromEntries(formData));
  await prisma.schedule.create({
    data: {
      projectId: data.projectId,
      title: data.title,
      startAt: new Date(data.startAt),
      endAt: new Date(data.endAt),
      address: data.address,
      isConfirmed: !!data.isConfirmed,
      createdById: user.id
    }
  });
  revalidatePath("/schedules");
}

export default async function SchedulesPage() {
  const user = await requireUser();
  const where = user.role === "ADMIN" ? {} : { project: { members: { some: { userId: user.id } } } };
  const [schedules, projects] = await Promise.all([
    prisma.schedule.findMany({ where: where as any, include: { project: true }, orderBy: { startAt: "asc" } }),
    prisma.project.findMany({ where: where as any, orderBy: { name: "asc" } })
  ]);
  return (
    <main className="container-page space-y-4">
      <h1 className="text-2xl font-bold">予定管理</h1>
      <ul className="rounded-lg bg-white p-4 shadow">
        {schedules.map((s) => (
          <li key={s.id} className="border-b py-2 text-sm">
            <Link href={`/schedules/${s.id}`} className="text-blue-600 underline">{s.title}</Link> / {s.project.name}
          </li>
        ))}
      </ul>
      <form action={createSchedule} className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-2">
        <select name="projectId" className="rounded border p-2">{projects.map((p) => <option value={p.id} key={p.id}>{p.name}</option>)}</select>
        <input name="title" className="rounded border p-2" placeholder="作業タイトル" required />
        <input name="startAt" type="datetime-local" className="rounded border p-2" required />
        <input name="endAt" type="datetime-local" className="rounded border p-2" required />
        <input name="address" className="rounded border p-2" placeholder="住所" />
        <button className="rounded bg-slate-900 p-2 text-white">作成</button>
      </form>
    </main>
  );
}
