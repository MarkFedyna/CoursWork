"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";

interface WarehouseAdjustQuantityProps {
  onQuantityUpdated?: () => void;
}

export function WarehouseAdjustQuantity({ onQuantityUpdated }: WarehouseAdjustQuantityProps) {
  const supabase = createSupabaseBrowserClient();
  const [resourceId, setResourceId] = useState<string>("");
  const [delta, setDelta] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const resourceIdNum = parseInt(resourceId);
      const deltaNum = parseFloat(delta);

      if (isNaN(resourceIdNum) || isNaN(deltaNum)) {
        throw new Error("Введіть коректні числові значення");
      }

      const { data, error: rpcError } = await supabase.rpc(
        "adjust_warehouse_quantity",
        {
          p_resource_id: resourceIdNum,
          p_delta: deltaNum,
        }
      );

      if (rpcError) throw rpcError;

      setSuccess(
        `Кількість успішно змінена. Нова кількість: ${data.quantity} ${data.unit_of_measure}`
      );
      setResourceId("");
      setDelta("");
      
      if (onQuantityUpdated) {
        onQuantityUpdated();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка виконання");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-semibold mb-4">
        Коригування кількості на складі
      </h3>

      <form onSubmit={handleAdjust} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              ID ресурсу
            </label>
            <input
              type="number"
              required
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              placeholder="Наприклад: 1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Зміна (дельта)
            </label>
            <input
              type="number"
              step="0.001"
              required
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              placeholder="Наприклад: -10 або +50"
            />
            <p className="mt-1 text-xs text-slate-500">
              Від'ємне значення для списання, додатне для додавання
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
        >
          {loading ? "Виконання..." : "Коригувати кількість"}
        </button>
      </form>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-4 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-700">
          {success}
        </div>
      )}
    </div>
  );
}

