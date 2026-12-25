import api from './api';
import { Employee, EmployeeCreate, EmployeeUpdate } from '../types';

export const employeeService = {
  async getEmployees(): Promise<Employee[]> {
    const response = await api.get<Employee[]>('/employees');
    return response.data;
  },

  async getEmployee(id: string): Promise<Employee> {
    const response = await api.get<Employee>(`/employees/${id}`);
    return response.data;
  },

  async createEmployee(data: EmployeeCreate): Promise<Employee> {
    const response = await api.post<Employee>('/employees', data);
    return response.data;
  },

  async updateEmployee(id: string, data: EmployeeUpdate): Promise<Employee> {
    const response = await api.put<Employee>(`/employees/${id}`, data);
    return response.data;
  },

  async deleteEmployee(id: string): Promise<void> {
    await api.delete(`/employees/${id}`);
  },
};
