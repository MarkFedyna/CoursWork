import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";
import { AnalyticsClient } from "@/components/analytics/AnalyticsClient";

async function getCrops() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("crops")
    .select("crop_id, name, variety")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching crops:", error);
    return [];
  }

  return data || [];
}

export default async function AnalyticsPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  if (!hasAccess(user.role, ["admin", "field_worker"])) {
    redirect("/dashboard");
  }

  const crops = await getCrops();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Аналітика урожаю</h1>
          <p className="mt-2 text-slate-600">
            Складний аналіз продуктивності полів та статистика урожаю
          </p>
        </header>

        <AnalyticsClient crops={crops} />
      </div>
    </div>
  );
}

