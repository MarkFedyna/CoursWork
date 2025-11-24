import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TableCrud } from "@/components/crud/TableCrud";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getOperationResources() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("operation_resources")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching operation resources:", error);
    return [];
  }

  return data || [];
}

export default async function OperationResourcesPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "field_worker", "warehouse_manager", "worker"])) {
    redirect("/dashboard");
  }

  const operationResources = await getOperationResources();

  const canCreate = hasAccess(user.role, ["admin", "field_worker", "warehouse_manager"]);
  const canUpdate = hasAccess(user.role, ["admin", "field_worker"]);
  const canDelete = hasAccess(user.role, ["admin"]);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Використані ресурси</h1>
          <p className="mt-2 text-slate-600">
            Управління ресурсами, використаними в операціях на полях
          </p>
        </header>

        <TableCrud
          tableName="operation_resources"
          columns={[
            { key: "operation_resource_id", label: "ID", readonly: true },
            { key: "operation_id_fk", label: "ID операції", type: "number" },
            { key: "resource_id_fk", label: "ID ресурсу", type: "number" },
            { key: "quantity_used", label: "Використано кількість", type: "number" },
          ]}
          initialData={operationResources}
          primaryKey="operation_resource_id"
          canCreate={canCreate}
          canUpdate={canUpdate}
          canDelete={canDelete}
        />
      </div>
    </div>
  );
}

