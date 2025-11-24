"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";
import { BACKEND_PUBLIC_URL } from "@/lib/env";

const roles = [
  { value: "admin", label: "Адміністратор" },
  { value: "field_worker", label: "Польовий працівник" },
  { value: "warehouse_manager", label: "Комірник" },
  { value: "veterinary", label: "Ветеринар" },
  { value: "worker", label: "Працівник" },
  { value: "chief_mechanic", label: "Головний механік" },
];

const defaultState = {
  email: "",
  password: "",
  first_name: "",
  last_name: "",
  middle_name: "",
  phone_number: "",
  position: "",
  role_code: "worker",
};

type Employee = {
  employee_id: number;
  auth_user_id: string | null;
  role_code: string;
};

export const AdminCreateEmployeeForm = () => {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [form, setForm] = useState(defaultState);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setCurrentUserId(data.session?.user.id ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUserId(session?.user?.id ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  const loadEmployees = async () => {
    const res = await fetch(`${BACKEND_PUBLIC_URL}/employees`);
    const data = await res.json();
    setEmployees(data);
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const me = employees.find((emp) => emp.auth_user_id === currentUserId);
  const isAdmin = me?.role_code === "admin";

  const handleChange =
    (key: keyof typeof form) =>
    (value: string): void => {
      setForm((prev) => ({ ...prev, [key]: value }));
    };

  const handleSubmit = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const response = await fetch(`${BACKEND_PUBLIC_URL}/admin/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          middle_name: form.middle_name || null,
          phone_number: form.phone_number || null,
          position: form.position || "Працівник",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? "Не вдалося створити працівника");
      }

      setFeedback("Працівника створено, облікові дані готові до видачі.");
      setForm(defaultState);
      loadEmployees();
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Невідома помилка");
    } finally {
      setLoading(false);
    }
  };

  if (!currentUserId) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white/80 p-6 text-sm text-slate-500">
        Увійдіть як адміністратор, щоб створювати облікові записи працівників.
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white/70 p-6 text-sm text-slate-500">
        Ви увійшли як роль {me?.role_code ?? "невідома"}. Тільки адміністратор може
        додавати нових співробітників.
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-6 shadow-inner">
      <h3 className="text-lg font-semibold text-emerald-900">
        Запросити нового працівника
      </h3>
      <p className="mt-1 text-sm text-emerald-700">
        Адміністратор вводить email та тимчасовий пароль, передає їх співробітнику
        особисто. Після входу працівник може змінити пароль у профілі Supabase.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <label className="text-sm font-medium text-emerald-900">
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange("email")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          Тимчасовий пароль
          <input
            type="password"
            value={form.password}
            onChange={(e) => handleChange("password")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          Імʼя
          <input
            value={form.first_name}
            onChange={(e) => handleChange("first_name")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          Прізвище
          <input
            value={form.last_name}
            onChange={(e) => handleChange("last_name")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          По батькові
          <input
            value={form.middle_name}
            onChange={(e) => handleChange("middle_name")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          Телефон
          <input
            value={form.phone_number}
            onChange={(e) => handleChange("phone_number")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          Посада
          <input
            value={form.position}
            onChange={(e) => handleChange("position")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          />
        </label>
        <label className="text-sm font-medium text-emerald-900">
          Роль доступу
          <select
            value={form.role_code}
            onChange={(e) => handleChange("role_code")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-emerald-200 bg-white px-4 py-2 focus:border-emerald-400 focus:outline-none"
          >
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-6 w-full rounded-2xl bg-emerald-600 px-5 py-3 text-base font-semibold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Створюємо..." : "Додати працівника"}
      </button>

      {feedback && (
        <p className="mt-3 text-sm text-emerald-800">
          {feedback}
        </p>
      )}
    </div>
  );
};

