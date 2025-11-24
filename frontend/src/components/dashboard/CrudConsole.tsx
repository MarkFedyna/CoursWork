"use client";

import { useEffect, useMemo, useState } from "react";
import { BACKEND_PUBLIC_URL } from "@/lib/env";

type FieldType = "text" | "number" | "decimal" | "date" | "textarea" | "select" | "boolean";

type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { label: string; value: string }[];
};

type EntityConfig = {
  key: string;
  label: string;
  endpoint: string;
  primaryKey: string;
  displayFields: string[];
  fields: FieldConfig[];
};

const ENTITY_CONFIG: EntityConfig[] = [
  {
    key: "employees",
    label: "Працівники",
    endpoint: "/employees",
    primaryKey: "employee_id",
    displayFields: ["employee_id", "first_name", "last_name", "email", "phone_number", "position", "role_code"],
    fields: [
      { name: "auth_user_id", label: "Auth user ID", type: "text" },
      { name: "email", label: "Email", type: "text", required: true },
      { name: "first_name", label: "Імʼя", type: "text", required: true },
      { name: "last_name", label: "Прізвище", type: "text", required: true },
      { name: "middle_name", label: "По батькові", type: "text" },
      { name: "phone_number", label: "Телефон", type: "text" },
      { name: "position", label: "Посада", type: "text", required: true },
      {
        name: "role_code",
        label: "Роль",
        type: "select",
        required: true,
        options: [
          { value: "admin", label: "Адміністратор" },
          { value: "warehouse", label: "Комірник" },
          { value: "field", label: "Польові роботи" },
          { value: "machinery", label: "Техніка" },
          { value: "procurement", label: "Закупівлі" },
        ],
      },
    ],
  },
  {
    key: "fields",
    label: "Поля",
    endpoint: "/fields",
    primaryKey: "field_id",
    displayFields: ["field_id", "cadastral_number", "area", "soil_type"],
    fields: [
      { name: "cadastral_number", label: "Кадастровий номер", type: "text", required: true },
      { name: "area", label: "Площа (га)", type: "decimal", required: true },
      { name: "soil_type", label: "Тип ґрунту", type: "text" },
    ],
  },
  {
    key: "crops",
    label: "Культури",
    endpoint: "/crops",
    primaryKey: "crop_id",
    displayFields: ["crop_id", "name", "variety", "ripening_period_days"],
    fields: [
      { name: "name", label: "Назва", type: "text", required: true },
      { name: "variety", label: "Сорт", type: "text" },
      { name: "ripening_period_days", label: "Період дозрівання (дні)", type: "number", required: true },
    ],
  },
  {
    key: "animals",
    label: "Тварини",
    endpoint: "/animals",
    primaryKey: "animal_id",
    displayFields: ["animal_id", "tag_number", "species", "breed", "birth_date", "vaccinated"],
    fields: [
      { name: "tag_number", label: "Бирка", type: "text", required: true },
      { name: "species", label: "Вид", type: "text", required: true },
      { name: "breed", label: "Порода", type: "text" },
      { name: "birth_date", label: "Дата народження", type: "date", required: true },
      {
        name: "vaccinated",
        label: "Вакцинована",
        type: "boolean",
      },
    ],
  },
  {
    key: "machinery",
    label: "Техніка",
    endpoint: "/machinery",
    primaryKey: "machinery_id",
    displayFields: ["machinery_id", "model", "type", "status", "responsible_employee_id"],
    fields: [
      { name: "model", label: "Модель", type: "text", required: true },
      { name: "type", label: "Тип", type: "text", required: true },
      {
        name: "status",
        label: "Статус",
        type: "select",
        required: true,
        options: [
          { value: "справна", label: "Справна" },
          { value: "в ремонті", label: "В ремонті" },
          { value: "на ТО", label: "На ТО" },
        ],
      },
      { name: "responsible_employee_id", label: "ID відповідального", type: "number" },
    ],
  },
  {
    key: "warehouse",
    label: "Склад",
    endpoint: "/warehouse",
    primaryKey: "resource_id",
    displayFields: ["resource_id", "resource_name", "unit_of_measure", "quantity"],
    fields: [
      { name: "resource_name", label: "Назва ресурсу", type: "text", required: true },
      { name: "unit_of_measure", label: "Одиниця виміру", type: "text", required: true },
      { name: "quantity", label: "Кількість", type: "decimal", required: true },
    ],
  },
  {
    key: "field_operations",
    label: "Польові операції",
    endpoint: "/field-operations",
    primaryKey: "operation_id",
    displayFields: ["operation_id", "field_id_fk", "crop_id_fk", "employee_id_fk", "sowing_date", "harvest_date"],
    fields: [
      { name: "field_id_fk", label: "ID поля", type: "number", required: true },
      { name: "crop_id_fk", label: "ID культури", type: "number", required: true },
      { name: "employee_id_fk", label: "ID працівника", type: "number", required: true },
      { name: "machinery_id_fk", label: "ID техніки", type: "number" },
      { name: "sowing_date", label: "Дата посіву", type: "date", required: true },
      { name: "harvest_date", label: "Дата збору", type: "date" },
      { name: "yield_tonnes", label: "Урожай (т)", type: "decimal" },
      { name: "notes", label: "Нотатки", type: "textarea" },
    ],
  },
  {
    key: "operation_resources",
    label: "Використані ресурси",
    endpoint: "/operation-resources",
    primaryKey: "operation_resource_id",
    displayFields: ["operation_resource_id", "operation_id_fk", "resource_id_fk", "quantity_used"],
    fields: [
      { name: "operation_id_fk", label: "ID операції", type: "number", required: true },
      { name: "resource_id_fk", label: "ID ресурсу", type: "number", required: true },
      { name: "quantity_used", label: "Використана кількість", type: "decimal", required: true },
    ],
  },
];

const coerceValue = (field: FieldConfig, value: string) => {
  if (value === "" || value === null || value === undefined) return null;
  switch (field.type) {
    case "number":
      return Number(value);
    case "decimal":
      return Number(value);
    case "boolean":
      return value === "true";
    default:
      return value;
  }
};

type RowRecord = Record<string, unknown>;

type LookupMaps = {
  fields: Record<number, string>;
  crops: Record<number, string>;
  employees: Record<number, string>;
  machinery: Record<number, string>;
  warehouse: Record<number, string>;
};

const LOOKUP_ENDPOINTS = [
  { key: "fields", endpoint: "/fields" },
  { key: "crops", endpoint: "/crops" },
  { key: "employees", endpoint: "/employees" },
  { key: "machinery", endpoint: "/machinery" },
  { key: "warehouse", endpoint: "/warehouse" },
] as const;

export const CrudConsole = () => {
  const [selectedEntityKey, setSelectedEntityKey] = useState(ENTITY_CONFIG[0].key);
  const [data, setData] = useState<RowRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createValues, setCreateValues] = useState<Record<string, string>>({});
  const [editRecordId, setEditRecordId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState(false);
  const [deleteInProgressId, setDeleteInProgressId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [lookupMaps, setLookupMaps] = useState<LookupMaps>({
    fields: {},
    crops: {},
    employees: {},
    machinery: {},
    warehouse: {},
  });

  const config = useMemo(
    () => ENTITY_CONFIG.find((entity) => entity.key === selectedEntityKey)!,
    [selectedEntityKey]
  );

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${BACKEND_PUBLIC_URL}${config.endpoint}`);
        if (!res.ok) throw new Error("Не вдалося завантажити дані");
        const payload = await res.json();
        setData(payload);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Невідома помилка");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [config.endpoint, refreshIndex]);

  useEffect(() => {
    const loadLookups = async () => {
      try {
        const responses = await Promise.all(
          LOOKUP_ENDPOINTS.map(async (item) => {
            const res = await fetch(`${BACKEND_PUBLIC_URL}${item.endpoint}`);
            if (!res.ok) throw new Error(`Не вдалося завантажити ${item.key}`);
            const payload: RowRecord[] = await res.json();
            return { key: item.key, payload };
          })
        );

        const nextLookups: LookupMaps = {
          fields: {},
          crops: {},
          employees: {},
          machinery: {},
          warehouse: {},
        };

        responses.forEach(({ key, payload }) => {
          switch (key) {
            case "fields":
              (payload as Array<{ field_id: number; cadastral_number: string }>).forEach((row) => {
                nextLookups.fields[row.field_id] = `Поле #${row.field_id} · ${row.cadastral_number}`;
              });
              break;
            case "crops":
              (payload as Array<{ crop_id: number; name: string; variety: string | null }>).forEach((row) => {
                nextLookups.crops[row.crop_id] = `${row.name}${row.variety ? ` (${row.variety})` : ""}`;
              });
              break;
            case "employees":
              (
                payload as Array<{ employee_id: number; first_name: string; last_name: string }>
              ).forEach((row) => {
                nextLookups.employees[row.employee_id] = `${row.first_name} ${row.last_name}`;
              });
              break;
            case "machinery":
              (payload as Array<{ machinery_id: number; model: string; type: string }>).forEach((row) => {
                nextLookups.machinery[row.machinery_id] = `${row.model} (${row.type})`;
              });
              break;
            case "warehouse":
              (payload as Array<{ resource_id: number; resource_name: string }>).forEach((row) => {
                nextLookups.warehouse[row.resource_id] = `${row.resource_name}`;
              });
              break;
            default:
              break;
          }
        });

        setLookupMaps(nextLookups);
      } catch (lookupError) {
        console.error(lookupError);
      }
    };

    loadLookups();
  }, []);

  const formatWithLookup = (field: string, value: unknown): string => {
    if (value === null || value === undefined || value === "") return "—";
    const numericValue = Number(value);

    if (["field_id", "field_id_fk"].includes(field)) {
      return lookupMaps.fields[numericValue] ?? `Поле #${value}`;
    }
    if (["crop_id", "crop_id_fk"].includes(field)) {
      return lookupMaps.crops[numericValue] ?? `Культура #${value}`;
    }
    if (
      ["employee_id", "employee_id_fk", "responsible_employee_id"].includes(field)
    ) {
      return lookupMaps.employees[numericValue] ?? `Працівник #${value}`;
    }
    if (["machinery_id", "machinery_id_fk"].includes(field)) {
      return lookupMaps.machinery[numericValue] ?? `Техніка #${value}`;
    }
    if (["resource_id", "resource_id_fk"].includes(field)) {
      return lookupMaps.warehouse[numericValue] ?? `Ресурс #${value}`;
    }
    return String(value);
  };

  const formatValueForInput = (field: FieldConfig, value: unknown): string => {
    if (value === null || value === undefined) return "";
    if (field.type === "date" && typeof value === "string") {
      return value.slice(0, 10);
    }
    if (field.type === "boolean") {
      return value ? "true" : "false";
    }
    return String(value);
  };

  const handleCreate = async () => {
    try {
      const payload: Record<string, unknown> = {};
      for (const field of config.fields) {
        const raw = createValues[field.name] ?? "";
        if (!raw && field.required) {
          throw new Error(`Поле ${field.label} є обовʼязковим`);
        }
        if (raw) {
          payload[field.name] = coerceValue(field, raw);
        }
      }

      const res = await fetch(`${BACKEND_PUBLIC_URL}${config.endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error ?? "Не вдалося створити запис");
      }

      setStatusMessage("Запис створено");
      setCreateValues({});
      setRefreshIndex((prev) => prev + 1);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Невідома помилка");
    }
  };

  const startEdit = (row: RowRecord) => {
    const rowId = row[config.primaryKey];
    if (rowId === undefined || rowId === null) return;
    const values: Record<string, string> = {};
    config.fields.forEach((field) => {
      values[field.name] = formatValueForInput(field, row[field.name]);
    });
    setEditRecordId(String(rowId));
    setEditValues(values);
    setStatusMessage(null);
  };

  const cancelEdit = () => {
    setEditRecordId(null);
    setEditValues({});
  };

  const handleInlineUpdate = async () => {
    if (!editRecordId) return;
    try {
      setActionLoading(true);
      const payload: Record<string, unknown> = {};
      Object.entries(editValues).forEach(([key, value]) => {
        const field = config.fields.find((f) => f.name === key);
        if (!field || value === "") return;
        payload[key] = coerceValue(field, value);
      });

      if (!Object.keys(payload).length) {
        throw new Error("Заповніть поля для оновлення");
      }

      const res = await fetch(`${BACKEND_PUBLIC_URL}${config.endpoint}/${editRecordId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error ?? "Не вдалося оновити запис");
      }

      setStatusMessage(`Запис #${editRecordId} оновлено`);
      setEditRecordId(null);
      setEditValues({});
      setRefreshIndex((prev) => prev + 1);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Невідома помилка");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRowDelete = async (recordId: string) => {
    try {
      setDeleteInProgressId(recordId);
      const res = await fetch(`${BACKEND_PUBLIC_URL}${config.endpoint}/${recordId}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) {
        const error = await res.json();
        throw new Error(error.error ?? "Не вдалося видалити запис");
      }
      setStatusMessage(`Запис #${recordId} видалено`);
      if (editRecordId === recordId) {
        cancelEdit();
      }
      setRefreshIndex((prev) => prev + 1);
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Невідома помилка");
    } finally {
      setDeleteInProgressId(null);
    }
  };

  const renderInput = (field: FieldConfig, state: Record<string, string>, setter: (value: string) => void) => {
    const value = state[field.name] ?? "";
    switch (field.type) {
      case "textarea":
        return (
          <textarea
            value={value}
            onChange={(e) => setter(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
            rows={3}
          />
        );
      case "select":
        return (
          <select
            value={value}
            onChange={(e) => setter(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
          >
            <option value="">—</option>
            {field.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      case "boolean":
        return (
          <select
            value={value}
            onChange={(e) => setter(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
          >
            <option value="">—</option>
            <option value="true">Так</option>
            <option value="false">Ні</option>
          </select>
        );
      default:
        return (
          <input
            type={field.type === "number" || field.type === "decimal" ? "number" : field.type === "date" ? "date" : "text"}
            value={value}
            onChange={(e) => setter(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        );
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Сутність</p>
            <select
              value={selectedEntityKey}
              onChange={(e) => {
                setSelectedEntityKey(e.target.value);
                setCreateValues({});
                setEditValues({});
                setEditRecordId(null);
                setDeleteInProgressId(null);
                setStatusMessage(null);
                setRefreshIndex((prev) => prev + 1);
              }}
              className="mt-2 rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
            >
              {ENTITY_CONFIG.map((entity) => (
                <option key={entity.key} value={entity.key}>
                  {entity.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setRefreshIndex((prev) => prev + 1)}
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:border-emerald-300 hover:text-emerald-600"
          >
            Оновити дані
          </button>
        </div>

        <div className="mt-6 overflow-auto rounded-2xl border border-slate-100">
          {loading ? (
            <p className="p-4 text-sm text-slate-500">Завантаження...</p>
          ) : error ? (
            <p className="p-4 text-sm text-red-500">{error}</p>
          ) : (
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  {config.displayFields.map((field) => (
                    <th key={field} className="px-4 py-2 font-medium">
                      {field}
                    </th>
                  ))}
                  <th className="px-4 py-2 text-right font-medium">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.slice(0, 10).map((row) => (
                  <tr key={`${row[config.primaryKey]}`} className={editRecordId === String(row[config.primaryKey]) ? "bg-emerald-50/40" : undefined}>
                    {config.displayFields.map((field) => {
                      const displayValue = formatWithLookup(field, row[field]);
                      return (
                        <td key={field} className="px-4 py-2 text-slate-900">
                          {displayValue}
                        </td>
                      );
                    })}
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          className="rounded-xl border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-600 hover:border-emerald-400"
                          onClick={() => startEdit(row)}
                        >
                          Редагувати
                        </button>
                        <button
                          className="rounded-xl border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:border-red-400 disabled:opacity-60"
                          onClick={() => row[config.primaryKey] && handleRowDelete(String(row[config.primaryKey]))}
                          disabled={deleteInProgressId === String(row[config.primaryKey])}
                        >
                          {deleteInProgressId === String(row[config.primaryKey]) ? "..." : "Видалити"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!data.length && (
                  <tr>
                    <td className="px-4 py-3 text-center text-slate-500" colSpan={config.displayFields.length + 1}>
                      Даних немає
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Створити запис</h3>
          <div className="mt-4 space-y-4">
            {config.fields.map((field) => (
              <label key={field.name} className="block text-sm font-medium text-slate-600">
                {field.label}
                {renderInput(field, createValues, (value) =>
                  setCreateValues((prev) => ({ ...prev, [field.name]: value }))
                )}
              </label>
            ))}
          </div>
          <button
            onClick={handleCreate}
            className="mt-4 w-full rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Створити
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            {editRecordId ? `Редагування запису #${editRecordId}` : "Обери рядок для редагування"}
          </h3>
          {editRecordId ? (
            <>
              <div className="mt-4 space-y-4">
                {config.fields.map((field) => (
                  <label key={field.name} className="block text-sm font-medium text-slate-600">
                    {field.label}
                    {renderInput(field, editValues, (value) =>
                      setEditValues((prev) => ({ ...prev, [field.name]: value }))
                    )}
                  </label>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={handleInlineUpdate}
                  disabled={actionLoading}
                  className="flex-1 rounded-2xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
                >
                  {actionLoading ? "Зберігаю..." : "Зберегти"}
                </button>
                <button
                  onClick={cancelEdit}
                  className="flex-1 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:border-slate-400"
                >
                  Скасувати
                </button>
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Натисніть «Редагувати» в таблиці, щоб підготувати форму зі значеннями конкретного рядка.
            </p>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-3xl border border-slate-200 bg-white/80 p-4 text-sm text-slate-700">
          {statusMessage}
        </div>
      )}
    </div>
  );
};

