export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      fields: {
        Row: {
          field_id: number;
          cadastral_number: string;
          area: string;
          soil_type: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['fields']['Row'], 'field_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['fields']['Insert']>;
      };
      crops: {
        Row: {
          crop_id: number;
          name: string;
          variety: string | null;
          ripening_period_days: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['crops']['Row'], 'crop_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['crops']['Insert']>;
      };
      warehouse: {
        Row: {
          resource_id: number;
          resource_name: string;
          unit_of_measure: string;
          quantity: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['warehouse']['Row'], 'resource_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['warehouse']['Insert']>;
      };
      animals: {
        Row: {
          animal_id: number;
          tag_number: string;
          species: string;
          breed: string | null;
          birth_date: string;
          vaccinated: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['animals']['Row'], 'animal_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['animals']['Insert']>;
      };
      field_operations: {
        Row: {
          operation_id: number;
          field_id_fk: number;
          crop_id_fk: number;
          employee_id_fk: number;
          machinery_id_fk: number | null;
          sowing_date: string;
          harvest_date: string | null;
          yield_tonnes: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['field_operations']['Row'], 'operation_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['field_operations']['Insert']>;
      };
      employees: {
        Row: {
          employee_id: number;
          auth_user_id: string | null;
          email: string;
          first_name: string;
          last_name: string;
          middle_name: string | null;
          phone_number: string | null;
          position: string;
          role_code: string;
          password: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['employees']['Row'], 'employee_id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['employees']['Insert']>;
      };
      audit_logs: {
        Row: {
          audit_id: number;
          actor_id: string | null;
          entity: string;
          entity_id: string;
          action: string;
          payload: Json | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['audit_logs']['Row'], 'audit_id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['audit_logs']['Insert']>;
      };
    };
  };
}

