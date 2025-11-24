import { createSupabaseServerClient } from './supabaseServerClient';
import { Database } from '../types/database.types';

export type UserRole = 'admin' | 'field_worker' | 'warehouse_manager' | 'veterinary' | 'worker' | 'chief_mechanic';

export interface UserWithRole {
  userId: string;
  employeeId: number | null;
  role: UserRole | null;
  firstName: string | null;
  lastName: string | null;
  position: string | null;
}

export async function getCurrentUserWithRole(): Promise<UserWithRole | null> {
  const supabase = await createSupabaseServerClient();
  
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: employee, error: employeeError } = await supabase
    .from('employees')
    .select('employee_id, role_code, first_name, last_name, position')
    .eq('auth_user_id', user.id)
    .single();

  if (employeeError || !employee) {
    return {
      userId: user.id,
      employeeId: null,
      role: null,
      firstName: null,
      lastName: null,
      position: null,
    };
  }

  const emp = employee as {
    employee_id: number;
    role_code: string;
    first_name: string;
    last_name: string;
    position: string;
  };

  return {
    userId: user.id,
    employeeId: emp.employee_id,
    role: emp.role_code as UserRole | null,
    firstName: emp.first_name,
    lastName: emp.last_name,
    position: emp.position,
  };
}

export function hasAccess(role: UserRole | null, requiredRoles: UserRole[]): boolean {
  if (!role) return false;
  return requiredRoles.includes(role);
}

export function getAccessibleTables(role: UserRole | null): string[] {
  if (!role) return [];

  const accessMap: Record<UserRole, string[]> = {
    admin: [
      'employees',
      'fields',
      'crops',
      'warehouse',
      'animals',
      'machinery',
      'field_operations',
      'operation_resources',
    ],
    field_worker: ['fields', 'crops', 'field_operations', 'operation_resources'],
    warehouse_manager: ['warehouse', 'operation_resources'],
    veterinary: ['animals'],
    worker: ['fields', 'crops', 'warehouse', 'animals', 'field_operations', 'operation_resources'],
    chief_mechanic: ['machinery'],
  };

  return accessMap[role] || [];
}

