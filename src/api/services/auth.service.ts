import { ApiClient } from '../api-client';
import { Endpoints } from '../endpoints';
import type { Credentials, AuthToken, ApiResponse } from '../../types';

interface LoginResponse {
  token: string;
  expiresAt: number;
  user: {
    id: number;
    email: string;
    name: string;
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthService — API operations for authentication
// ─────────────────────────────────────────────────────────────────────────────

export class AuthService {
  constructor(private readonly client: ApiClient) {}

  async login(credentials: Credentials): Promise<ApiResponse<LoginResponse>> {
    return this.client.post<LoginResponse>(Endpoints.AUTH.LOGIN, {
      email: credentials.username,
      password: credentials.password,
    });
  }

  async logout(token: string): Promise<ApiResponse<void>> {
    return this.client.post<void>(Endpoints.AUTH.LOGOUT, undefined, {
      Authorization: `Bearer ${token}`,
    });
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthToken>> {
    return this.client.post<AuthToken>(Endpoints.AUTH.REFRESH, { refreshToken });
  }

  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<LoginResponse>> {
    return this.client.post<LoginResponse>(Endpoints.AUTH.REGISTER, data);
  }
}
