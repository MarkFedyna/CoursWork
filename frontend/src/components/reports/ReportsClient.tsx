"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";
import { Database } from "@/types/database.types";

type UserRole = "admin" | "field_worker" | "warehouse_manager" | "veterinary" | "worker" | "chief_mechanic";

interface ReportsClientProps {
  userRole: UserRole | null;
}

type ReportType =
  | "operations"
  | "warehouse"
  | "fields"
  | "crops"
  | "animals"
  | "machinery"
  | "employees";

export function ReportsClient({ userRole }: ReportsClientProps) {
  const [selectedReport, setSelectedReport] = useState<ReportType>("operations");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const supabase = createSupabaseBrowserClient();

  const reportTypes: Array<{
    value: ReportType;
    label: string;
    description: string;
    roles: UserRole[];
  }> = [
    {
      value: "operations",
      label: "Операції на полях",
      description: "Звіт по всіх операціях на полях за період",
      roles: ["admin", "field_worker"],
    },
    {
      value: "warehouse",
      label: "Складські запаси",
      description: "Поточний стан складських запасів",
      roles: ["admin", "warehouse_manager"],
    },
    {
      value: "fields",
      label: "Поля",
      description: "Інформація про всі поля господарства",
      roles: ["admin", "field_worker"],
    },
    {
      value: "crops",
      label: "Культури",
      description: "Список всіх культур",
      roles: ["admin", "field_worker"],
    },
    {
      value: "animals",
      label: "Тварини",
      description: "Реєстр тварин господарства",
      roles: ["admin", "veterinary"],
    },
    {
      value: "machinery",
      label: "Техніка",
      description: "Список техніки та її статус",
      roles: ["admin", "chief_mechanic"],
    },
    {
      value: "employees",
      label: "Працівники",
      description: "Список працівників",
      roles: ["admin"],
    },
  ];

  const availableReports = reportTypes.filter((report) =>
    userRole ? report.roles.includes(userRole) : false
  );

  const generateReport = async () => {
    setLoading(true);
    setError(null);
    setReportData(null);

    try {
      const tableName = selectedReport === "operations" ? "field_operations" : selectedReport;
      let query = supabase.from(tableName as any).select("*");

      if (selectedReport === "operations") {
        if (startDate) {
          query = query.gte("sowing_date", startDate);
        }
        if (endDate) {
          query = query.lte("sowing_date", endDate);
        }
        query = query.order("sowing_date", { ascending: false });
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      if (selectedReport === "operations" && data) {
        const enrichedData = await Promise.all(
          data.map(async (op: any) => {
            const [field, crop, employee, machinery] = await Promise.all([
              supabase
                .from("fields")
                .select("cadastral_number, area")
                .eq("field_id", op.field_id_fk)
                .single(),
              supabase
                .from("crops")
                .select("name, variety")
                .eq("crop_id", op.crop_id_fk)
                .single(),
              supabase
                .from("employees")
                .select("first_name, last_name")
                .eq("employee_id", op.employee_id_fk)
                .single(),
              op.machinery_id_fk
                ? supabase
                    .from("machinery")
                    .select("model, type")
                    .eq("machinery_id", op.machinery_id_fk)
                    .single()
                : Promise.resolve({ data: null }),
            ]);

            return {
              ...op,
              field_info: field.data
                ? `${field.data.cadastral_number} (${field.data.area} га)`
                : "Невідомо",
              crop_info: crop.data
                ? `${crop.data.name}${crop.data.variety ? ` (${crop.data.variety})` : ""}`
                : "Невідомо",
              employee_info: employee.data
                ? `${employee.data.first_name} ${employee.data.last_name}`
                : "Невідомо",
              machinery_info: machinery.data
                ? `${machinery.data.model} (${machinery.data.type})`
                : "Не використовувалась",
            };
          })
        );
        setReportData(enrichedData);
      } else {
        setReportData(data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка генерації звіту");
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    if (!reportData || reportData.length === 0) return;

    const headers = Object.keys(reportData[0]);
    const csvContent = [
      headers.join(","),
      ...reportData.map((row) =>
        headers
          .map((header) => {
            const value = row[header];
            if (value === null || value === undefined) return "";
            if (typeof value === "object") return JSON.stringify(value);
            return String(value).replace(/"/g, '""');
          })
          .map((v) => `"${v}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `звіт_${selectedReport}_${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToJSON = () => {
    if (!reportData) return;

    const jsonContent = JSON.stringify(reportData, null, 2);
    const blob = new Blob([jsonContent], { type: "application/json" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `звіт_${selectedReport}_${new Date().toISOString().split("T")[0]}.json`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">
          Вибір типу звіту
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableReports.map((report) => (
            <button
              key={report.value}
              onClick={() => setSelectedReport(report.value)}
              className={`rounded-lg border-2 p-4 text-left transition-colors ${
                selectedReport === report.value
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="font-semibold text-slate-900">{report.label}</div>
              <div className="mt-1 text-sm text-slate-600">
                {report.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">
          Параметри звіту
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {selectedReport === "operations" && (
            <>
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
            </>
          )}
        </div>
        <button
          onClick={generateReport}
          disabled={loading}
          className="mt-4 rounded-lg bg-emerald-500 px-6 py-2 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
        >
          {loading ? "Генерація звіту..." : "Сформувати звіт"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {reportData && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-slate-900">
              Результати звіту ({reportData.length} записів)
            </h2>
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                className="rounded-lg bg-slate-600 px-4 py-2 text-white font-medium hover:bg-slate-700 transition-colors"
              >
                Експорт CSV
              </button>
              <button
                onClick={exportToJSON}
                className="rounded-lg bg-slate-600 px-4 py-2 text-white font-medium hover:bg-slate-700 transition-colors"
              >
                Експорт JSON
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 sticky top-0">
                  <tr>
                    {reportData.length > 0 &&
                      Object.keys(reportData[0]).map((key) => (
                        <th
                          key={key}
                          className="px-4 py-3 text-left text-xs font-semibold text-slate-700 uppercase"
                        >
                          {key}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {reportData.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      {Object.keys(reportData[0]).map((key) => (
                        <td
                          key={key}
                          className="px-4 py-3 text-slate-600 max-w-xs truncate"
                          title={String(row[key] || "")}
                        >
                          {row[key] === null || row[key] === undefined
                            ? "—"
                            : typeof row[key] === "object"
                            ? JSON.stringify(row[key])
                            : String(row[key])}
                        </td>
                      ))}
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

