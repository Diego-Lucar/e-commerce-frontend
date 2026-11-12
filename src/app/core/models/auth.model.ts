/** Espejo de `Role` del backend. */
export type Role = 'ADMIN' | 'USER';

/** Espejo de `LoginRequestDto`. */
export interface LoginPayload {
  email: string;
  password: string;
}

/** Espejo de `RegisterRequestDto`. */
export interface RegisterPayload {
  name: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}

/** Espejo de `UserResponseDTO`. */
export interface AuthUser {
  id: number;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
}

/** Espejo de `AuthResponse`. Ojo: `expiresIn` viene en segundos. */
export interface AuthResponse {
  token: string;
  expiresIn: number;
  user: AuthUser;
}

/** Lo que guardamos en sessionStorage. */
export interface AuthSession {
  token: string;
  /** Epoch en milisegundos, calculado desde `expiresIn`. */
  expiresAt: number;
  user: AuthUser;
}

/** Cuerpos de error del `GlobalExceptionHandler` y del entry point. */
export interface ApiError {
  message: string;
  errors?: Record<string, string>;
}
