"use client";

import { useState, useEffect, useMemo } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";
import { Database } from "@/types/database.types";

type TableName = keyof Database["public"]["Tables"];

type TableRow<T extends TableName> = Database["public"]["Tables"][T]["Row"];
type TableInsert<T extends TableName> = Database["public"]["Tables"][T]["Insert"];
type TableUpdate<T extends TableName> = Database["public"]["Tables"][T]["Update"];

interface TableCrudProps<T extends TableName> {
  tableName: T;
  columns: {
    key: keyof TableRow<T>;
    label: string;
    type?: "text" | "number" | "date" | "boolean" | "select";
    options?: { label: string; value: string }[];
    readonly?: boolean;
    searchable?: boolean;
    filterable?: boolean;
    sortable?: boolean;
  }[];
  initialData: TableRow<T>[];
  primaryKey: keyof TableRow<T>;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  getSelectOptions?: (column: string) => Promise<{ label: string; value: any }[]>;
  onRefreshRequested?: (refreshFn: () => Promise<void>) => void;
}

export function TableCrud<T extends TableName>({
  tableName,
  columns,
  initialData,
  primaryKey,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
  getSelectOptions,
  onRefreshRequested,
}: TableCrudProps<T>) {
  const supabase = createSupabaseBrowserClient();
  const [data, setData] = useState<TableRow<T>[]>(initialData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<TableInsert<T>>>({});
  
  const [searchQuery, setSearchQuery] = useState("");
  const [filterColumn, setFilterColumn] = useState<keyof TableRow<T> | "">("");
  const [filterValue, setFilterValue] = useState("");
  
  const [sortColumn, setSortColumn] = useState<keyof TableRow<T> | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const refreshData = async () => {
    try {
      const { data: freshData, error: fetchError } = await supabase
        .from(tableName)
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;
      if (freshData) setData(freshData as TableRow<T>[]);
    } catch (err) {
      console.error("Error refreshing data:", err);
    }
  };

  useEffect(() => {
    if (onRefreshRequested) {
      onRefreshRequested(refreshData);
    }
  }, [onRefreshRequested]);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const { data: newRow, error: createError } = await supabase
        .from(tableName)
        .insert(formData as any)
        .select()
        .single();

      if (createError) throw createError;

      setData([newRow, ...data]);
      setFormData({});
      setShowCreateForm(false);
      setSuccess("Запис створено успішно");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка створення");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: number) => {
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const { data: updatedRow, error: updateError } = await supabase
        .from(tableName)
        .update(formData as any)
        .eq(primaryKey as string, id)
        .select()
        .single();

      if (updateError) throw updateError;

      setData(data.map((row) => (row[primaryKey] === id ? updatedRow : row)));
      setEditingId(null);
      setFormData({});
      setSuccess("Запис оновлено успішно");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка оновлення");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Ви впевнені, що хочете видалити цей запис?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .eq(primaryKey as string, id);

      if (deleteError) throw deleteError;

      setData(data.filter((row) => row[primaryKey] !== id));
      setSuccess("Запис видалено успішно");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка видалення");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (row: TableRow<T>) => {
    setEditingId(row[primaryKey] as number);
    setFormData(row as any);
    setShowCreateForm(false);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setShowCreateForm(false);
    setFormData({});
  };

  const renderField = (column: typeof columns[0], value: any) => {
    if (column.type === "boolean") {
      return value ? "Так" : "Ні";
    }
    if (column.type === "date" && value) {
      return new Date(value).toLocaleDateString("uk-UA");
    }
    return value ?? "-";
  };

  const filteredAndSearchedData = useMemo(() => {
    let result = [...data];

    if (searchQuery) {
      const searchableColumns = columns.filter((col) => col.searchable !== false);
      result = result.filter((row) =>
        searchableColumns.some((col) => {
          const value = row[col.key];
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(searchQuery.toLowerCase());
        })
      );
    }

    if (filterColumn && filterValue) {
      result = result.filter((row) => {
        const value = row[filterColumn];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(filterValue.toLowerCase());
      });
    }

    if (sortColumn) {
      result.sort((a, b) => {
        const aVal = a[sortColumn];
        const bVal = b[sortColumn];
        
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
        }
        
        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        
        if (sortDirection === "asc") {
          return aStr.localeCompare(bStr, "uk");
        } else {
          return bStr.localeCompare(aStr, "uk");
        }
      });
    }

    return result;
  }, [data, searchQuery, filterColumn, filterValue, sortColumn, sortDirection, columns]);

  const handleSort = (columnKey: keyof TableRow<T>) => {
    const column = columns.find((col) => col.key === columnKey);
    if (column?.sortable === false) return;
    
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnKey);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (columnKey: keyof TableRow<T>) => {
    if (sortColumn !== columnKey) return "↕";
    return sortDirection === "asc" ? "↑" : "↓";
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-emerald-700">
          {success}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-slate-900">
          {tableName.charAt(0).toUpperCase() + tableName.slice(1)}
        </h2>
        {canCreate && (
          <button
            onClick={() => {
              cancelEdit();
              setShowCreateForm(true);
            }}
            className="rounded-lg bg-emerald-500 px-4 py-2 text-white font-medium hover:bg-emerald-600 transition-colors"
          >
            + Додати
          </button>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Пошук
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Введіть текст для пошуку..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Фільтр по колонці
            </label>
            <div className="flex gap-2">
              <select
                value={filterColumn as string}
                onChange={(e) => {
                  setFilterColumn(e.target.value as keyof TableRow<T>);
                  setFilterValue("");
                }}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              >
                <option value="">Виберіть колонку...</option>
                {columns
                  .filter((col) => col.filterable !== false && col.key !== primaryKey)
                  .map((col) => (
                    <option key={col.key as string} value={col.key as string}>
                      {col.label}
                    </option>
                  ))}
              </select>
              {filterColumn && (
                <input
                  type="text"
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  placeholder="Значення..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                />
              )}
            </div>
          </div>
        </div>

        {(searchQuery || filterValue) && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">
              Знайдено записів: {filteredAndSearchedData.length}
            </span>
            <button
              onClick={() => {
                setSearchQuery("");
                setFilterColumn("");
                setFilterValue("");
              }}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Очистити фільтри
            </button>
          </div>
        )}
      </div>

      {(showCreateForm || editingId !== null) && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingId !== null ? "Редагувати" : "Створити"}
          </h3>
          <div className="space-y-4">
            {columns
              .filter((col) => !col.readonly && col.key !== primaryKey)
              .map((column) => {
                const columnKey = column.key as string;
                const value = formData[columnKey as keyof typeof formData];

                if (column.type === "select" && column.options) {
                  return (
                    <div key={columnKey}>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        {column.label}
                      </label>
                      <select
                        value={String(value || "")}
                        onChange={(e) =>
                          setFormData({ ...formData, [columnKey]: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="">Виберіть...</option>
                        {column.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (column.type === "boolean") {
                  return (
                    <div key={columnKey}>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        {column.label}
                      </label>
                      <select
                        value={value ? "true" : "false"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [columnKey]: e.target.value === "true",
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="false">Ні</option>
                        <option value="true">Так</option>
                      </select>
                    </div>
                  );
                }

                return (
                  <div key={columnKey}>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      {column.label}
                    </label>
                    <input
                      type={column.type === "date" ? "date" : column.type === "number" ? "number" : "text"}
                      value={(() => {
                        if (value === null || value === undefined) return "";
                        if (typeof value === "string" || typeof value === "number") return String(value);
                        return "";
                      })()}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [columnKey]:
                            column.type === "number"
                              ? parseFloat(e.target.value) || 0
                              : e.target.value,
                        } as any)
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                );
              })}

            <div className="flex gap-3 pt-4">
              <button
                onClick={() =>
                  editingId !== null
                    ? handleUpdate(editingId)
                    : handleCreate()
                }
                disabled={loading}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
              >
                {loading
                  ? "Збереження..."
                  : editingId !== null
                  ? "Оновити"
                  : "Створити"}
              </button>
              <button
                onClick={cancelEdit}
                className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
              >
                Скасувати
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key as string}
                    className={`px-4 py-3 text-left text-sm font-semibold text-slate-700 ${
                      column.sortable !== false ? "cursor-pointer hover:bg-slate-100" : ""
                    }`}
                    onClick={() => column.sortable !== false && handleSort(column.key)}
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {column.sortable !== false && (
                        <span className={`text-xs font-semibold ${
                          sortColumn === column.key 
                            ? "text-emerald-600" 
                            : "text-slate-400"
                        }`}>
                          {getSortIcon(column.key)}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                {(canUpdate || canDelete) && (
                  <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                    Дії
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredAndSearchedData.map((row) => (
                <tr key={row[primaryKey] as number} className="hover:bg-slate-50">
                  {columns.map((column) => (
                    <td
                      key={column.key as string}
                      className="px-4 py-3 text-sm text-slate-600"
                    >
                      {renderField(column, row[column.key])}
                    </td>
                  ))}
                  {(canUpdate || canDelete) && (
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        {canUpdate && (
                          <button
                            onClick={() => startEdit(row)}
                            className="text-emerald-600 hover:text-emerald-700 font-medium"
                          >
                            Редагувати
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() =>
                              handleDelete(row[primaryKey] as number)
                            }
                            className="text-red-600 hover:text-red-700 font-medium"
                          >
                            Видалити
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredAndSearchedData.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            {data.length === 0
              ? "Немає даних для відображення"
              : "За вашими критеріями пошуку нічого не знайдено"}
          </div>
        )}
      </div>
    </div>
  );
}

