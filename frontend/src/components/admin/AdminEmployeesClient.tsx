"use client";

import { useState, useMemo } from "react";
import { createEmployee, updateEmployee, deleteEmployee } from "@/app/admin/employees/actions";
import type { CreateEmployeeData } from "@/app/admin/employees/actions";
import { Database } from "@/types/database.types";

type Employee = Database["public"]["Tables"]["employees"]["Row"];

interface AdminEmployeesClientProps {
  initialEmployees: Employee[];
}

export function AdminEmployeesClient({ initialEmployees }: AdminEmployeesClientProps) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Set<number>>(new Set());
  
  const [searchQuery, setSearchQuery] = useState("");
  
  const [sortColumn, setSortColumn] = useState<keyof Employee | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [formData, setFormData] = useState<CreateEmployeeData>({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    middle_name: "",
    phone_number: "",
    position: "",
    role_code: "field_worker",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.employee_id, formData);
        setSuccess("Працівника оновлено успішно");
      } else {
        await createEmployee(formData);
        setSuccess("Працівника створено успішно");
      }

      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (employeeId: number) => {
    if (!confirm("Ви впевнені, що хочете видалити цього працівника?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await deleteEmployee(employeeId);
      setEmployees(employees.filter((e) => e.employee_id !== employeeId));
      setSuccess("Працівника видалено успішно");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка видалення");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      email: "",
      password: "",
      first_name: employee.first_name,
      last_name: employee.last_name,
      middle_name: employee.middle_name || "",
      phone_number: employee.phone_number || "",
      position: employee.position,
      role_code: employee.role_code as any,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      email: "",
      password: "",
      first_name: "",
      last_name: "",
      middle_name: "",
      phone_number: "",
      position: "",
      role_code: "worker",
    });
    setEditingEmployee(null);
    setShowForm(false);
  };

  const handleSort = (columnKey: keyof Employee) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(columnKey);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (columnKey: keyof Employee) => {
    if (sortColumn !== columnKey) return "↕";
    return sortDirection === "asc" ? "↑" : "↓";
  };

  const filteredAndSortedEmployees = useMemo(() => {
    let result = [...employees];

    if (searchQuery) {
      result = result.filter((emp) =>
        Object.values(emp).some((val) =>
          val !== null && String(val).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    if (sortColumn) {
      result.sort((a, b) => {
        let aVal: any;
        let bVal: any;

        if (sortColumn === "last_name") {
          aVal = `${a.last_name} ${a.first_name} ${a.middle_name || ""}`.trim();
          bVal = `${b.last_name} ${b.first_name} ${b.middle_name || ""}`.trim();
        } else {
          aVal = a[sortColumn];
          bVal = b[sortColumn];
        }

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
  }, [employees, searchQuery, sortColumn, sortDirection]);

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
          Список працівників
        </h2>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="rounded-lg bg-emerald-500 px-4 py-2 text-white font-medium hover:bg-emerald-600 transition-colors"
        >
          + Додати працівника
        </button>
      </div>

      {showForm && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold mb-4">
            {editingEmployee ? "Редагувати працівника" : "Новий працівник"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!editingEmployee && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Пароль *
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ім'я *
                </label>
                <input
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={(e) =>
                    setFormData({ ...formData, first_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Прізвище *
                </label>
                <input
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={(e) =>
                    setFormData({ ...formData, last_name: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                По батькові
              </label>
              <input
                type="text"
                value={formData.middle_name}
                onChange={(e) =>
                  setFormData({ ...formData, middle_name: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Телефон
              </label>
              <input
                type="tel"
                value={formData.phone_number}
                onChange={(e) =>
                  setFormData({ ...formData, phone_number: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Посада *
              </label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) =>
                  setFormData({ ...formData, position: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Роль *
              </label>
              <select
                required
                value={formData.role_code}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    role_code: e.target.value as any,
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-500 focus:outline-none"
              >
                <option value="admin">Адміністратор</option>
                <option value="field_worker">Польовий працівник</option>
                <option value="warehouse_manager">Комірник</option>
                <option value="veterinary">Ветеринар</option>
                <option value="worker">Працівник</option>
                <option value="chief_mechanic">Головний механік</option>
              </select>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-white font-medium hover:bg-emerald-600 disabled:opacity-50 transition-colors"
              >
                {loading ? "Збереження..." : editingEmployee ? "Оновити" : "Створити"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
              >
                Скасувати
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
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
          {searchQuery && (
            <div className="flex items-center gap-2 pt-6">
              <span className="text-sm text-slate-600">
                Знайдено записів: {filteredAndSortedEmployees.length}
              </span>
              <button
                onClick={() => setSearchQuery("")}
                className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Очистити
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-100"
                onClick={() => handleSort("employee_id")}
              >
                <div className="flex items-center gap-2">
                  ID
                  <span className={`text-xs font-semibold ${
                    sortColumn === "employee_id" 
                      ? "text-emerald-600" 
                      : "text-slate-400"
                  }`}>
                    {getSortIcon("employee_id")}
                  </span>
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-100"
                onClick={() => handleSort("last_name")}
              >
                <div className="flex items-center gap-2">
                  ПІБ
                  <span className={`text-xs font-semibold ${
                    sortColumn === "last_name" 
                      ? "text-emerald-600" 
                      : "text-slate-400"
                  }`}>
                    {getSortIcon("last_name")}
                  </span>
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-100"
                onClick={() => handleSort("email")}
              >
                <div className="flex items-center gap-2">
                  Email
                  <span className={`text-xs font-semibold ${
                    sortColumn === "email" 
                      ? "text-emerald-600" 
                      : "text-slate-400"
                  }`}>
                    {getSortIcon("email")}
                  </span>
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-100"
                onClick={() => handleSort("phone_number")}
              >
                <div className="flex items-center gap-2">
                  Телефон
                  <span className={`text-xs font-semibold ${
                    sortColumn === "phone_number" 
                      ? "text-emerald-600" 
                      : "text-slate-400"
                  }`}>
                    {getSortIcon("phone_number")}
                  </span>
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-100"
                onClick={() => handleSort("position")}
              >
                <div className="flex items-center gap-2">
                  Посада
                  <span className={`text-xs font-semibold ${
                    sortColumn === "position" 
                      ? "text-emerald-600" 
                      : "text-slate-400"
                  }`}>
                    {getSortIcon("position")}
                  </span>
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-100"
                onClick={() => handleSort("role_code")}
              >
                <div className="flex items-center gap-2">
                  Роль
                  <span className={`text-xs font-semibold ${
                    sortColumn === "role_code" 
                      ? "text-emerald-600" 
                      : "text-slate-400"
                  }`}>
                    {getSortIcon("role_code")}
                  </span>
                </div>
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                Пароль
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                Дії
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredAndSortedEmployees.map((employee) => (
              <tr key={employee.employee_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm text-slate-600">
                  {employee.employee_id}
                </td>
                <td className="px-4 py-3 text-sm text-slate-900">
                  {employee.last_name} {employee.first_name}{" "}
                  {employee.middle_name}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {employee.email ?? "—"}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {employee.phone_number ?? "—"}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">{employee.position}</td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  <span className="inline-block rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                    {employee.role_code}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-600">
                  {employee.password ? (
                    <div className="flex items-center gap-2">
                      <span className="font-mono">
                        {visiblePasswords.has(employee.employee_id)
                          ? employee.password
                          : "•".repeat(8)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const newVisible = new Set(visiblePasswords);
                          if (newVisible.has(employee.employee_id)) {
                            newVisible.delete(employee.employee_id);
                          } else {
                            newVisible.add(employee.employee_id);
                          }
                          setVisiblePasswords(newVisible);
                        }}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                        title={
                          visiblePasswords.has(employee.employee_id)
                            ? "Приховати пароль"
                            : "Показати пароль"
                        }
                      >
                        {visiblePasswords.has(employee.employee_id) ? "👁️" : "👁️‍🗨️"}
                      </button>
                    </div>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(employee)}
                      className="text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Редагувати
                    </button>
                    <button
                      onClick={() => handleDelete(employee.employee_id)}
                      className="text-red-600 hover:text-red-700 font-medium"
                    >
                      Видалити
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

