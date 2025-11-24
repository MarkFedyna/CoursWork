import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TableCrud } from "@/components/crud/TableCrud";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getMachinery() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("machinery")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching machinery:", error);
    return [];
  }

  return data || [];
}

export default async function MachineryPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "chief_mechanic"])) {
    redirect("/dashboard");
  }

  const machinery = await getMachinery();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Техніка</h1>
          <p className="mt-2 text-slate-600">
            Управління технікою господарства
          </p>
        </header>

        <TableCrud
          tableName="machinery"
          columns={[
            { key: "machinery_id", label: "ID", readonly: true },
            { key: "model", label: "Модель", type: "text" },
            { key: "type", label: "Тип", type: "text" },
            {
              key: "status",
              label: "Статус",
              type: "select",
              options: [
                { label: "Справна", value: "справна" },
                { label: "В ремонті", value: "в ремонті" },
                { label: "На ТО", value: "на ТО" },
              ],
            },
            { key: "responsible_employee_id", label: "Відповідальний працівник ID", type: "number" },
          ]}
          initialData={machinery}
          primaryKey="machinery_id"
          canCreate={hasAccess(user.role, ["admin", "chief_mechanic"])}
          canUpdate={hasAccess(user.role, ["admin", "chief_mechanic"])}
          canDelete={hasAccess(user.role, ["admin"])}
        />
      </div>
    </div>
  );
}

