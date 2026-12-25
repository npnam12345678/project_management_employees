import api from './api';
import { Department, DepartmentCreate, DepartmentUpdate, Employee } from '../types';

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    const response = await api.get<Department[]>('/departments');
    return response.data;
  },

  async getDepartment(id: string): Promise<Department> {
    const response = await api.get<Department>(`/departments/${id}`);
    return response.data;
  },

  async getDepartmentEmployees(id: string): Promise<Employee[]> {
    const response = await api.get<Employee[]>(`/departments/${id}/employees`);
    return response.data;
  },

  async createDepartment(data: DepartmentCreate): Promise<Department> {
    const response = await api.post<Department>('/departments', data);
    return response.data;
  },

  async updateDepartment(id: string, data: DepartmentUpdate): Promise<Department> {
    const response = await api.put<Department>(`/departments/${id}`, data);
    return response.data;
  },

  async deleteDepartment(id: string): Promise<void> {
    await api.delete(`/departments/${id}`);
  },
};
