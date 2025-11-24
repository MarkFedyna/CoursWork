import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TableCrud } from "@/components/crud/TableCrud";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getOperations() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("field_operations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching operations:", error);
    return [];
  }

  return data || [];
}

export default async function OperationsPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "field_worker", "worker"])) {
    redirect("/dashboard");
  }

  const operations = await getOperations();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Операції на полях</h1>
          <p className="mt-2 text-slate-600">
            Управління операціями на полях
          </p>
        </header>

        <TableCrud
          tableName="field_operations"
          columns={[
            { key: "operation_id", label: "ID", readonly: true },
            { key: "field_id_fk", label: "ID поля", type: "number" },
            { key: "crop_id_fk", label: "ID культури", type: "number" },
            { key: "employee_id_fk", label: "ID працівника", type: "number" },
            { key: "machinery_id_fk", label: "ID техніки", type: "number" },
            { key: "sowing_date", label: "Дата посіву", type: "date" },
            { key: "harvest_date", label: "Дата збору", type: "date" },
            { key: "yield_tonnes", label: "Урожай (тонни)", type: "number" },
            { key: "notes", label: "Примітки", type: "text" },
          ]}
          initialData={operations}
          primaryKey="operation_id"
          canCreate={hasAccess(user.role, ["admin", "field_worker"])}
          canUpdate={hasAccess(user.role, ["admin", "field_worker"])}
          canDelete={hasAccess(user.role, ["admin"])}
        />
      </div>
    </div>
  );
}

