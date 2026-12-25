import api from './api';
import { Account, AuthResponse, LoginPayload } from '../types';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/api/auth/login', payload);
    return response.data;
  },

  async getMe(): Promise<Account> {
    const response = await api.get<Account>('/api/auth/me');
    return response.data;
  },

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('auth_user');
  },
};
