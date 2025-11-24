import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabaseServerClient";
import { LowStockAlert } from "@/components/dashboard/LowStockAlert";
import { FieldsStatusKPI } from "@/components/dashboard/FieldsStatusKPI";
import { SummaryCard } from "@/components/dashboard/SummaryCard";

async function getSummary() {
  const supabase = await createSupabaseServerClient();

  const [fieldsResult, cropsResult, warehouseResult, machineryResult] =
    await Promise.all([
      supabase.from("fields").select("field_id", { count: "exact" }),
      supabase.from("crops").select("crop_id", { count: "exact" }),
      supabase.from("warehouse").select("resource_id", { count: "exact" }),
      supabase.from("machinery").select("status"),
    ]);

  const machineryStatus = (machineryResult.data as { status: string }[] | null)?.reduce(
    (acc, item) => {
      const status = item.status || "невідомо";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  ) || {};

  return {
    fields: fieldsResult.count || 0,
    crops: cropsResult.count || 0,
    warehouse_items: warehouseResult.count || 0,
    machinery_status: machineryStatus,
  };
}

async function getLowStockItems() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("warehouse")
    .select("*")
    .lt("quantity", 100)
    .order("quantity", { ascending: true });

  if (error) {
    console.error("Error fetching low stock items:", error);
    return [];
  }

  return data || [];
}

async function getFieldsStatus() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("field_operations")
    .select(
      `
      operation_id,
      sowing_date,
      harvest_date,
      fields!inner(cadastral_number, area),
      crops!inner(name)
    `
    )
    .is("harvest_date", null)
    .order("sowing_date", { ascending: false });

  if (error) {
    console.error("Error fetching fields status:", error);
    return [];
  }

  return data || [];
}

export default async function DashboardPage() {
  const user = await getCurrentUserWithRole();

  if (!user) {
    redirect("/");
  }

  const [summary, lowStockItems, fieldsStatus] = await Promise.all([
    getSummary(),
    getLowStockItems(),
    getFieldsStatus(),
  ]);

  const showLowStockAlert =
    hasAccess(user.role, ["admin", "warehouse_manager"]) &&
    lowStockItems.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="flex flex-col gap-3">
          <h1 className="text-4xl font-semibold uppercase tracking-widest text-emerald-500">
            Панель стану
          </h1>
          <p className="text-base text-slate-600">
            Огляд стану фермерського господарства та ключові показники
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard label="Поля" value={summary.fields} helper="шт." />
          <SummaryCard label="Культури" value={summary.crops} helper="шт." />
          <SummaryCard
            label="Запаси складу"
            value={summary.warehouse_items}
            helper="позицій на складі"
          />
          <SummaryCard
            label="Статуси техніки"
            value={Object.values(summary.machinery_status).reduce(
              (acc, v) => acc + v,
              0
            )}
            helper={Object.entries(summary.machinery_status)
              .map(([k, v]) => `${k}: ${v}`)
              .join(" · ")}
          />
        </section>

        {showLowStockAlert && (
          <section>
            <LowStockAlert items={lowStockItems} />
          </section>
        )}

        <section>
          <FieldsStatusKPI fields={fieldsStatus} />
        </section>
      </div>
    </div>
  );
}
