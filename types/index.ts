export interface User {
  id: string; // Ahora siempre será string, nunca undefined
  email: string;
  username?: string;
  createdAt?: string;
  updatedAt?: string;
  lastLogin?: string;
}

export interface Todo {
  id: string;
  userId: string;          // NUEVO: viene del backend
  title: string;
  completed: boolean;
  location?: {             // MANTIENE este nombre
    latitude: number;
    longitude: number;
    address?: string;      // Opcional para frontend
  };
  photoUri?: string;       // CAMBIO: de imageUrl a photoUri
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username?: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface TodoRequest {
  title: string;
  image?: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}