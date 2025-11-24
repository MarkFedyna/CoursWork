import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";

export default function Home() {
  return (
    <div className="relative isolate overflow-hidden bg-gradient-to-b from-emerald-50 via-white to-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 py-16 lg:flex-row lg:items-center lg:gap-20">
        <div className="flex-1">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-500">
            Фермерське господарство
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight text-slate-900 lg:text-5xl">
            Єдина система управління полями, складом, технікою та людьми
          </h1>
        </div>
        <div className="flex-1">
          <AuthForm />
        </div>
      </div>
    </div>
  );
}

