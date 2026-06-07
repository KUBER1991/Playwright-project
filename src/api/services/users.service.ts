import { ApiClient } from '../api-client';
import { Endpoints } from '../endpoints';
import type { UserData, ApiResponse } from '../../types';

interface User extends UserData {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export class UsersService {
  constructor(private readonly client: ApiClient) {}

  async getAll(params?: { page?: number; limit?: number; search?: string }): Promise<ApiResponse<User[]>> {
    return this.client.get<User[]>(Endpoints.USERS.BASE, params as Record<string, string | number | boolean>);
  }

  async getById(id: number): Promise<ApiResponse<User>> {
    return this.client.get<User>(Endpoints.USERS.BY_ID(id));
  }

  async getMe(): Promise<ApiResponse<User>> {
    return this.client.get<User>(Endpoints.USERS.ME);
  }

  async create(data: Partial<UserData>): Promise<ApiResponse<User>> {
    return this.client.post<User>(Endpoints.USERS.BASE, data);
  }

  async update(id: number, data: Partial<UserData>): Promise<ApiResponse<User>> {
    return this.client.put<User>(Endpoints.USERS.BY_ID(id), data);
  }

  async patch(id: number, data: Partial<UserData>): Promise<ApiResponse<User>> {
    return this.client.patch<User>(Endpoints.USERS.BY_ID(id), data);
  }

  async delete(id: number): Promise<ApiResponse<void>> {
    return this.client.delete<void>(Endpoints.USERS.BY_ID(id));
  }
}
