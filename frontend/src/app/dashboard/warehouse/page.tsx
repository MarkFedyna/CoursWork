import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";
import { WarehousePageClient } from "@/components/warehouse/WarehousePageClient";

async function getWarehouse() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("warehouse")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching warehouse:", error);
    return [];
  }

  return data || [];
}

export default async function WarehousePage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "warehouse_manager", "worker"])) {
    redirect("/dashboard");
  }

  const warehouse = await getWarehouse();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Склад</h1>
          <p className="mt-2 text-slate-600">
            Управління складськими запасами
          </p>
        </header>

        <WarehousePageClient
          initialData={warehouse}
          canCreate={hasAccess(user.role, ["admin", "warehouse_manager"])}
          canUpdate={hasAccess(user.role, ["admin", "warehouse_manager"])}
          canDelete={hasAccess(user.role, ["admin"])}
        />
      </div>
    </div>
  );
}

