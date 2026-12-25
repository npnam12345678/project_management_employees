export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface DepartmentCreate {
  name: string;
  code: string;
  description?: string | null;
}

export interface DepartmentUpdate {
  name?: string;
  code?: string;
  description?: string | null;
}

export interface Employee {
  id: string;
  full_name: string;
  day_of_birth: string;
  sex?: string | null;
  departments_id: string;
  position: string;
  phone?: string | null;
  address?: string | null;
  citizen_identification_number: string;
  email?: string | null;
  department?: Department;
}

export interface EmployeeCreate {
  full_name: string;
  day_of_birth: string;
  sex?: string | null;
  departments_id: string;
  position: string;
  phone?: string | null;
  address?: string | null;
  citizen_identification_number: string;
  email?: string | null;
}

export interface EmployeeUpdate {
  full_name?: string;
  day_of_birth?: string;
  sex?: string | null;
  departments_id?: string;
  position?: string;
  phone?: string | null;
  address?: string | null;
  citizen_identification_number?: string;
  email?: string | null;
}

export interface Position {
  id: string;
  position_code: string;
  position_name: string;
  level: string;
  description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PositionCreate {
  position_code: string;
  position_name: string;
  level: string;
  description?: string | null;
}

export interface PositionUpdate {
  position_code?: string;
  position_name?: string;
  level?: string;
  description?: string | null;
}

export interface Account {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  department_id?: string | null;
  uuid_role?: string | null;
  role_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AccountCreate {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  phone?: string | null;
  department_id?: string | null;
  uuid_role?: string | null;
  role_name?: string | null;
}

export interface AccountUpdate {
  email?: string;
  first_name?: string;
  last_name?: string;
  password?: string;
  phone?: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: Account;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
}
