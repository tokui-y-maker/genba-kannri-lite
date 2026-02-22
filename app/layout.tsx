import "./globals.css";
import Link from "next/link";
import { auth, signOut } from "@/auth";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="ja">
      <body>
        {session?.user && (
          <header className="border-b bg-white">
            <div className="container-page flex items-center justify-between py-3">
              <div className="flex gap-3 text-sm">
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/projects">案件</Link>
                <Link href="/schedules">予定</Link>
                <Link href="/reports">日報</Link>
              </div>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/auth/signin" });
                }}
              >
                <button className="text-sm text-slate-600">ログアウト</button>
              </form>
            </div>
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
