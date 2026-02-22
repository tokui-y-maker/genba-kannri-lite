import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canAccessProject } from "@/lib/access";
import { revalidatePath } from "next/cache";

async function duplicateSchedule(formData: FormData) {
  "use server";
  const user = await requireUser();
  const id = String(formData.get("id"));
  const startAt = String(formData.get("startAt"));
  const endAt = String(formData.get("endAt"));
  const source = await prisma.schedule.findUnique({ where: { id } });
  if (!source) notFound();
  if (!(await canAccessProject(user.id, user.role, source.projectId))) notFound();
  await prisma.schedule.create({
    data: {
      projectId: source.projectId,
      title: `${source.title} (複製)`,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      address: source.address,
      isConfirmed: false,
      createdById: user.id
    }
  });
  revalidatePath("/schedules");
}

export default async function ScheduleDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const schedule = await prisma.schedule.findUnique({ where: { id: params.id }, include: { project: true } });
  if (!schedule) notFound();
  if (!(await canAccessProject(user.id, user.role, schedule.projectId))) notFound();

  return (
    <main className="container-page space-y-4">
      <h1 className="text-2xl font-bold">{schedule.title}</h1>
      <p>{schedule.project.name}</p>
      {schedule.address && (
        <a
          className="text-blue-600 underline"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(schedule.address)}`}
          target="_blank"
        >
          住所をGoogleマップで開く
        </a>
      )}

      <form action={duplicateSchedule} className="space-y-2 rounded-lg bg-white p-4 shadow">
        <input type="hidden" name="id" value={schedule.id} />
        <h2 className="font-semibold">予定を複製</h2>
        <input name="startAt" type="datetime-local" className="rounded border p-2" required />
        <input name="endAt" type="datetime-local" className="rounded border p-2" required />
        <button className="rounded bg-slate-900 px-3 py-2 text-white">複製する</button>
      </form>
    </main>
  );
}
