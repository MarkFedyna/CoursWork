import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TableCrud } from "@/components/crud/TableCrud";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";

async function getAnimals() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("animals")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching animals:", error);
    return [];
  }

  return data || [];
}

export default async function AnimalsPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "veterinary", "worker"])) {
    redirect("/dashboard");
  }

  const animals = await getAnimals();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Тварини</h1>
          <p className="mt-2 text-slate-600">
            Управління тваринами господарства
          </p>
        </header>

        <TableCrud
          tableName="animals"
          columns={[
            { key: "animal_id", label: "ID", readonly: true },
            { key: "tag_number", label: "Номер бірки", type: "text" },
            { key: "species", label: "Вид", type: "text" },
            { key: "breed", label: "Порода", type: "text" },
            { key: "birth_date", label: "Дата народження", type: "date" },
            { key: "vaccinated", label: "Вакциновано", type: "boolean" },
          ]}
          initialData={animals}
          primaryKey="animal_id"
          canCreate={hasAccess(user.role, ["admin", "veterinary"])}
          canUpdate={hasAccess(user.role, ["admin", "veterinary"])}
          canDelete={hasAccess(user.role, ["admin"])}
        />
      </div>
    </div>
  );
}

