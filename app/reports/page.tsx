import Link from "next/link";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { reportSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";
import { appConfig } from "@/lib/env";

async function createReport(formData: FormData) {
  "use server";
  const user = await requireUser();
  const parsed = reportSchema.parse(Object.fromEntries(formData));

  const report = await prisma.dailyReport.create({
    data: {
      projectId: parsed.projectId,
      userId: user.id,
      workDate: new Date(parsed.workDate),
      workContent: parsed.workContent,
      breakMinutes: parsed.breakMinutes,
      startTime: parsed.startTime ? new Date(`${parsed.workDate}T${parsed.startTime}`) : null,
      endTime: parsed.endTime ? new Date(`${parsed.workDate}T${parsed.endTime}`) : null
    }
  });

  const files = formData.getAll("photos") as File[];
  if (files.length) {
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    for (const file of files) {
      if (!file.name) continue;
      const bytes = await file.arrayBuffer();
      const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, Buffer.from(bytes));
      await prisma.photo.create({ data: { reportId: report.id, filePath: `/uploads/${filename}` } });
    }
  }

  revalidatePath("/reports");
}

export default async function ReportsPage() {
  const user = await requireUser();
  const where = user.role === "ADMIN" ? {} : { members: { some: { userId: user.id } } };
  const [reports, projects] = await Promise.all([
    prisma.dailyReport.findMany({ where: { userId: user.id }, include: { project: true, photos: true }, orderBy: { workDate: "desc" } }),
    prisma.project.findMany({ where: where as any, orderBy: { name: "asc" } })
  ]);

  return (
    <main className="container-page space-y-4">
      <h1 className="text-2xl font-bold">日報</h1>
      <ul className="rounded-lg bg-white p-4 shadow">
        {reports.map((r) => (
          <li key={r.id} className="border-b py-2 text-sm">
            <Link href={`/reports/${r.id}`} className="text-blue-600 underline">{r.workDate.toLocaleDateString("ja-JP")}</Link> - {r.project.name}
          </li>
        ))}
      </ul>

      <form action={createReport} className="grid gap-2 rounded-lg bg-white p-4 shadow md:grid-cols-2">
        <input type="date" name="workDate" className="rounded border p-2" required />
        <select name="projectId" className="rounded border p-2">{projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <textarea name="workContent" className="rounded border p-2 md:col-span-2" placeholder="作業内容" required />
        <select name="breakMinutes" className="rounded border p-2">
          {Array.from({ length: 25 }).map((_, i) => i * 5).map((m) => <option key={m} value={m}>{m}分</option>)}
        </select>
        {appConfig.showWorkTime && (
          <>
            <input name="startTime" type="time" className="rounded border p-2" />
            <input name="endTime" type="time" className="rounded border p-2" />
          </>
        )}
        <input type="file" name="photos" multiple accept="image/*" className="rounded border p-2 md:col-span-2" />
        <button className="rounded bg-slate-900 p-2 text-white md:col-span-2">保存</button>
      </form>
    </main>
  );
}
