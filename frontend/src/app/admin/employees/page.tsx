import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminEmployeesClient } from "@/components/admin/AdminEmployeesClient";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getEmployees() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching employees:", error);
    return [];
  }

  return data || [];
}

export default async function AdminEmployeesPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin"])) {
    redirect("/dashboard");
  }

  const employees = await getEmployees();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Управління працівниками
          </h1>
          <p className="mt-2 text-slate-600">
            Створення та управління обліковими записами працівників
          </p>
        </header>

        <AdminEmployeesClient initialEmployees={employees} />
      </div>
    </div>
  );
}

