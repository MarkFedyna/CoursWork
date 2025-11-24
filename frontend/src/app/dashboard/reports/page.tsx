import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ReportsClient } from "@/components/reports/ReportsClient";

export default async function ReportsPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "field_worker", "warehouse_manager"])) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Звіти</h1>
          <p className="mt-2 text-slate-600">
            Формування та експорт звітів по різним розділам системи
          </p>
        </header>

        <ReportsClient userRole={user.role} />
      </div>
    </div>
  );
}

