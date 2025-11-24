"use server";

import { createSupabaseServerClient } from "@/lib/supabaseServerClient";
import { getCurrentUserWithRole, hasAccess } from "@/lib/auth";
import { redirect } from "next/navigation";
import { BACKEND_URL } from "@/lib/env";
import { Database } from "@/types/database.types";

export interface CreateEmployeeData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  phone_number?: string;
  position: string;
  role_code: "admin" | "field_worker" | "warehouse_manager" | "veterinary" | "worker" | "chief_mechanic";
}

export async function createEmployee(data: CreateEmployeeData) {
  const user = await getCurrentUserWithRole();

  if (!user || !hasAccess(user.role, ["admin"])) {
    throw new Error("Доступ заборонено");
  }

  try {
    const response = await fetch(`${BACKEND_URL}/admin/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Помилка створення працівника");
    }

    const result = await response.json();
    return { success: true, data: result };
  } catch (error) {
    console.error("Error creating employee:", error);
    throw error;
  }
}

export async function updateEmployee(
  employeeId: number,
  data: Partial<CreateEmployeeData>
) {
  const user = await getCurrentUserWithRole();

  if (!user || !hasAccess(user.role, ["admin"])) {
    throw new Error("Доступ заборонено");
  }

  const supabase = await createSupabaseServerClient();

  const { email, password, ...employeeData } = data;

  const updateData: Database["public"]["Tables"]["employees"]["Update"] = {
    first_name: employeeData.first_name,
    last_name: employeeData.last_name,
    middle_name: employeeData.middle_name || null,
    phone_number: employeeData.phone_number || null,
    position: employeeData.position,
    role_code: employeeData.role_code,
  };

  const { data: updated, error } = await supabase
    .from("employees")
    .update(updateData)
    .eq("employee_id", employeeId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return { success: true, data: updated };
}

export async function deleteEmployee(employeeId: number) {
  const user = await getCurrentUserWithRole();

  if (!user || !hasAccess(user.role, ["admin"])) {
    throw new Error("Доступ заборонено");
  }

  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("employees")
    .delete()
    .eq("employee_id", employeeId);

  if (error) {
    throw new Error(error.message);
  }

  return { success: true };
}

