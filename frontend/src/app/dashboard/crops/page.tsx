import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TableCrud } from "@/components/crud/TableCrud";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getCrops() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("crops")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching crops:", error);
    return [];
  }

  return data || [];
}

export default async function CropsPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "field_worker", "worker"])) {
    redirect("/dashboard");
  }

  const crops = await getCrops();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Культури</h1>
          <p className="mt-2 text-slate-600">
            Управління культурами господарства
          </p>
        </header>

        <TableCrud
          tableName="crops"
          columns={[
            { key: "crop_id", label: "ID", readonly: true },
            { key: "name", label: "Назва", type: "text" },
            { key: "variety", label: "Сорт", type: "text" },
            { key: "ripening_period_days", label: "Період дозрівання (дні)", type: "number" },
          ]}
          initialData={crops}
          primaryKey="crop_id"
          canCreate={hasAccess(user.role, ["admin", "field_worker"])}
          canUpdate={hasAccess(user.role, ["admin", "field_worker"])}
          canDelete={hasAccess(user.role, ["admin"])}
        />
      </div>
    </div>
  );
}

