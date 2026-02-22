import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canAccessProject } from "@/lib/access";
import { revalidatePath } from "next/cache";
import { CopyUrlButton } from "@/components/copy-url-button";

async function updateProject(formData: FormData) {
  "use server";
  const user = await requireUser();
  const id = String(formData.get("id"));
  if (!(await canAccessProject(user.id, user.role, id))) notFound();
  await prisma.project.update({
    where: { id },
    data: {
      status: String(formData.get("status")) as any,
      completedDate: formData.get("completedDate") ? new Date(String(formData.get("completedDate"))) : null
    }
  });
  revalidatePath(`/projects/${id}`);
}

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const ok = await canAccessProject(user.id, user.role, params.id);
  if (!ok) notFound();

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: { customer: true, schedules: true, reports: true }
  });
  if (!project) notFound();

  return (
    <main className="container-page space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{project.name}</h1>
        <CopyUrlButton />
      </div>
      <p>{project.customer.name} / {project.address}</p>
      <form action={updateProject} className="flex gap-2">
        <input type="hidden" name="id" value={project.id} />
        <select name="status" defaultValue={project.status} className="rounded border p-2">
          <option value="PLANNED">PLANNED</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="COMPLETED">COMPLETED</option><option value="ON_HOLD">ON_HOLD</option>
        </select>
        <input name="completedDate" type="date" className="rounded border p-2" defaultValue={project.completedDate?.toISOString().slice(0, 10)} />
        <button className="rounded bg-slate-900 px-3 py-2 text-white">更新</button>
      </form>
    </main>
  );
}
