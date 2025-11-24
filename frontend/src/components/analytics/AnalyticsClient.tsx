"use client";

import { useState } from "react";
import { BACKEND_PUBLIC_URL } from "@/lib/env";

interface Crop {
  crop_id: number;
  name: string;
  variety: string | null;
}

interface YieldStatistics {
  period: {
    startDate: string | null;
    endDate: string | null;
  };
  summary: {
    totalYield: number;
    totalArea: number;
    averageYieldPerHectare: number;
    operationCount: number;
  };
  cropStatistics: Record<
    string,
    {
      totalYield: number;
      totalArea: number;
      count: number;
      averageYieldPerHectare: number;
    }
  >;
  fieldRanking: Array<{
    cadastralNumber: string;
    totalYield: number;
    totalArea: number;
    operations: number;
    productivity: number;
  }>;
}

interface AnalyticsClientProps {
  crops: Crop[];
}

export function AnalyticsClient({ crops }: AnalyticsClientProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCropId, setSelectedCropId] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [statistics, setStatistics] = useState<YieldStatistics | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      if (selectedCropId) params.append("cropId", selectedCropId);

      const response = await fetch(
        `${BACKEND_PUBLIC_URL}/analytics/yield-statistics?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Не вдалося завантажити статистику");
      }

      const data = await response.json();
      setStatistics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка завантаження");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">
          Параметри аналізу
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Дата початку періоду
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Дата кінця періоду
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Культура (опціонально)
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Всі культури</option>
              {crops.map((crop) => (
                <option key={crop.crop_id} value={crop.crop_id}>
                  {crop.name} {crop.variety ? `(${crop.variety})` : ""}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={handleCalculate}
          disabled={loading}
          className="mt-4 rounded-lg bg-emerald-500 px-6 py-2 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
        >
          {loading ? "Розрахунок..." : "Розрахувати статистику"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {statistics && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Загальна статистика
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="text-sm text-slate-600 mb-1">Загальний урожай</div>
                <div className="text-2xl font-bold text-slate-900">
                  {statistics.summary.totalYield.toFixed(2)} т
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="text-sm text-slate-600 mb-1">Загальна площа</div>
                <div className="text-2xl font-bold text-slate-900">
                  {statistics.summary.totalArea.toFixed(2)} га
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="text-sm text-slate-600 mb-1">Середня урожайність</div>
                <div className="text-2xl font-bold text-emerald-600">
                  {statistics.summary.averageYieldPerHectare.toFixed(2)} т/га
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="text-sm text-slate-600 mb-1">Кількість операцій</div>
                <div className="text-2xl font-bold text-slate-900">
                  {statistics.summary.operationCount}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Статистика по культурах
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Культура
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Загальний урожай (т)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Площа (га)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Урожайність (т/га)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Операцій
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {Object.entries(statistics.cropStatistics).map(([crop, stats]) => (
                    <tr key={crop} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-900 font-medium">
                        {crop}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {stats.totalYield.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {stats.totalArea.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-emerald-600 font-semibold">
                        {stats.averageYieldPerHectare.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {stats.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">
              Рейтинг полів за продуктивністю
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Місце
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Кадастровий номер
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Урожай (т)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Площа (га)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Продуктивність (т/га)
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                      Операцій
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {statistics.fieldRanking.map((field, index) => (
                    <tr key={field.cadastralNumber} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-600">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                          {index + 1}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-900 font-medium">
                        {field.cadastralNumber}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {field.totalYield.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {field.totalArea.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-emerald-600 font-semibold">
                        {field.productivity.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {field.operations}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

