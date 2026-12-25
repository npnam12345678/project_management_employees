import api from './api';
import { Account, AccountCreate, AccountUpdate } from '../types';

export const accountService = {
  async getAccounts(): Promise<Account[]> {
    const response = await api.get<Account[]>('/accounts');
    return response.data;
  },

  async getAccount(id: string): Promise<Account> {
    const response = await api.get<Account>(`/accounts/${id}`);
    return response.data;
  },

  async createAccount(data: AccountCreate): Promise<Account> {
    const response = await api.post<Account>('/accounts', data);
    return response.data;
  },

  async updateAccount(id: string, data: AccountUpdate): Promise<Account> {
    const response = await api.put<Account>(`/accounts/${id}`, data);
    return response.data;
  },

  async deleteAccount(id: string): Promise<void> {
    await api.delete(`/accounts/${id}`);
  },
};
