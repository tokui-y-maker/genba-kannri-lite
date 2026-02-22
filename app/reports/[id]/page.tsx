import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function ReportDetailPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const report = await prisma.dailyReport.findUnique({
    where: { id: params.id },
    include: { project: true, photos: true }
  });
  if (!report || report.userId !== user.id) notFound();

  return (
    <main className="container-page space-y-3">
      <h1 className="text-xl font-bold">{report.project.name} 日報</h1>
      <p>{report.workContent}</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {report.photos.map((p) => (
          <Image key={p.id} src={p.filePath} alt="photo" width={300} height={180} className="rounded object-cover" />
        ))}
      </div>
    </main>
  );
}
