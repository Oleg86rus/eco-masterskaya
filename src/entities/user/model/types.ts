export type UserRole = "guest" | "customer" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
}

export interface AuthSession {
  user: User;
  token: string;
}
