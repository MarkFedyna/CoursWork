import { Database } from "@/types/database.types";

type WarehouseItem = Database["public"]["Tables"]["warehouse"]["Row"];

interface LowStockAlertProps {
  items: WarehouseItem[];
}

export function LowStockAlert({ items }: LowStockAlertProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-6">
      <div className="flex items-start gap-4">
        <div className="text-3xl">⚠️</div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold text-amber-900 mb-2">
            Низький залишок на складі
          </h2>
          <p className="text-sm text-amber-700 mb-4">
            Наступні ресурси мають кількість меншу за 100 одиниць:
          </p>
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.resource_id}
                className="flex items-center justify-between rounded-lg bg-white px-4 py-3 border border-amber-200"
              >
                <div>
                  <span className="font-medium text-slate-900">
                    {item.resource_name}
                  </span>
                  <span className="ml-2 text-sm text-slate-600">
                    ({item.unit_of_measure})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-amber-600">
                    {parseFloat(item.quantity).toFixed(2)}
                  </span>
                  <span className="ml-1 text-sm text-slate-600">
                    {item.unit_of_measure}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

