import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { getSession } from "@/lib/session";
import { Logo } from "@/components/brand/Logo";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { role } = await getSession();
  const isOwner = role === "owner";

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOwner={isOwner} />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center border-b border-border bg-card px-4 md:hidden print:hidden">
          <Link href="/dashboard" className="rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            <Logo className="text-base" markClassName="size-6" />
          </Link>
        </div>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-6 pb-28 md:px-8 md:pt-10 md:pb-12 print:p-0">
          {children}
        </main>
      </div>

      <BottomNav isOwner={isOwner} />
    </div>
  );
}
