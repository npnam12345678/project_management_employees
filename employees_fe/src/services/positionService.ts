import api from './api';
import { Position, PositionCreate, PositionUpdate } from '../types';

export const positionService = {
  async getPositions(): Promise<Position[]> {
    const response = await api.get<Position[]>('/positions');
    return response.data;
  },

  async getPosition(id: string): Promise<Position> {
    const response = await api.get<Position>(`/positions/${id}`);
    return response.data;
  },

  async createPosition(data: PositionCreate): Promise<Position> {
    const response = await api.post<Position>('/positions', data);
    return response.data;
  },

  async updatePosition(id: string, data: PositionUpdate): Promise<Position> {
    const response = await api.put<Position>(`/positions/${id}`, data);
    return response.data;
  },

  async deletePosition(id: string): Promise<void> {
    await api.delete(`/positions/${id}`);
  },
};
