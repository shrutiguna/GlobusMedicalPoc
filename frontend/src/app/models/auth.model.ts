export interface AuthRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  username: string;
  fullName: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
  expiresInMs: number;
}

export interface UserProfile {
  id: number;
  username: string;
  fullName: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
  enabled: boolean;
  createdAt: string;
}
