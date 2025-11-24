"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";

export const AuthForm = () => {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [state, setState] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (key: keyof typeof state) => (value: string) =>
    setState((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: state.email,
        password: state.password,
      });
      if (error) throw error;
      router.push("/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Невідома помилка");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-xl backdrop-blur">
      <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
        Доступ надає адміністратор господарства. Введіть облікові дані, які вам
        видали вручну.
      </div>

      <div className="mt-6 space-y-4">
        <label className="block text-sm font-medium text-slate-600">
          Email
          <input
            type="email"
            value={state.email}
            onChange={(e) => handleChange("email")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
            required
          />
        </label>

        <label className="block text-sm font-medium text-slate-600">
          Пароль
          <input
            type="password"
            value={state.password}
            onChange={(e) => handleChange("password")(e.target.value)}
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2 focus:border-emerald-400 focus:outline-none"
            required
          />
        </label>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-6 w-full rounded-2xl bg-emerald-500 px-5 py-3 text-center text-base font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Зачекайте..." : "Увійти"}
      </button>

      {message && (
        <p className="mt-4 text-center text-sm text-slate-600">{message}</p>
      )}
    </div>
  );
};

