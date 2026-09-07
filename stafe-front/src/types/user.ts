export type UserRole =
  | "Cliente"
  | "ADMIN";

export interface User {
  _id: string;
  clerkId: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}