import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TableCrud } from "@/components/crud/TableCrud";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getFields() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("fields")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching fields:", error);
    return [];
  }

  return data || [];
}

export default async function FieldsPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "field_worker", "worker"])) {
    redirect("/dashboard");
  }

  const fields = await getFields();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Поля</h1>
          <p className="mt-2 text-slate-600">
          Управління полями фермерського господарства
          </p>
        </header>

        <TableCrud
          tableName="fields"
          columns={[
            { key: "field_id", label: "ID", readonly: true },
            { key: "cadastral_number", label: "Кадастровий номер", type: "text" },
            { key: "area", label: "Площа (га)", type: "number" },
            { key: "soil_type", label: "Тип ґрунту", type: "text" },
          ]}
          initialData={fields}
          primaryKey="field_id"
          canCreate={hasAccess(user.role, ["admin", "field_worker"])}
          canUpdate={hasAccess(user.role, ["admin", "field_worker"])}
          canDelete={hasAccess(user.role, ["admin"])}
        />
      </div>
    </div>
  );
}

