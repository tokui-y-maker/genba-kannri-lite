import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { projectSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";

async function createProject(formData: FormData) {
  "use server";
  const user = await requireUser();
  const parsed = projectSchema.parse(Object.fromEntries(formData));
  const created = await prisma.project.create({
    data: {
      customerId: parsed.customerId,
      name: parsed.name,
      address: parsed.address,
      status: parsed.status,
      plannedCompletionDate: parsed.plannedCompletionDate ? new Date(parsed.plannedCompletionDate) : null,
      completedDate: parsed.completedDate ? new Date(parsed.completedDate) : null,
      revenue: parsed.revenue,
      createdById: user.id,
      members: { create: [{ userId: user.id }] }
    }
  });
  revalidatePath("/projects");
  return created.id;
}

export default async function ProjectsPage() {
  const user = await requireUser();
  const where = user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } };
  const [projects, customers] = await Promise.all([
    prisma.project.findMany({ where: where as any, include: { customer: true }, orderBy: { createdAt: "desc" } }),
    prisma.customer.findMany({ orderBy: { name: "asc" } })
  ]);

  return (
    <main className="container-page space-y-6">
      <h1 className="text-2xl font-bold">案件一覧</h1>
      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left">
              <th>ステータス</th><th>顧客名</th><th>案件名</th><th>住所</th><th>完了予定日</th><th>完了日</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => {
              const overdue = p.plannedCompletionDate && !p.completedDate && p.plannedCompletionDate < new Date();
              return (
                <tr key={p.id} className="border-t">
                  <td>{p.status}</td><td>{p.customer.name}</td>
                  <td><Link href={`/projects/${p.id}`} className="text-blue-600 underline">{p.name}</Link></td>
                  <td>{p.address}</td>
                  <td className={overdue ? "bg-red-100 text-red-700" : ""}>{p.plannedCompletionDate?.toLocaleDateString("ja-JP")}</td>
                  <td>{p.completedDate?.toLocaleDateString("ja-JP") ?? "-"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <form action={createProject} className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-3">
        <select name="customerId" className="rounded border p-2" required>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <input name="name" placeholder="案件名" className="rounded border p-2" required />
        <input name="address" placeholder="住所" className="rounded border p-2" />
        <select name="status" className="rounded border p-2"><option value="PLANNED">PLANNED</option><option value="IN_PROGRESS">IN_PROGRESS</option><option value="COMPLETED">COMPLETED</option></select>
        <input name="plannedCompletionDate" type="date" className="rounded border p-2" />
        <button className="rounded bg-slate-900 p-2 text-white">案件作成</button>
      </form>
    </main>
  );
}
