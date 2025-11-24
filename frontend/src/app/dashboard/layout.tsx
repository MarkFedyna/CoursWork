import { getCurrentUserWithRole } from "@/lib/auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  const userName = user.firstName && user.lastName
    ? `${user.firstName} ${user.lastName}`
    : null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar userRole={user.role} userName={userName} userPosition={user.position} />
      <main className="flex-1 overflow-y-auto lg:ml-0">
        <div className="min-h-full">{children}</div>
      </main>
    </div>
  );
}

