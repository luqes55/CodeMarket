export type UserRole =
  | "Cliente"
  | "ADMIN";

export interface User {
  _id: string;
  clerkId: string;
  name: string;
  userName?: string;
  email: string;
  role: UserRole;
  phone?: string;
  isVerified?: boolean;
  avatar?: UserImage;
  coverImage?: UserImage;

  createdAt: string;
  updatedAt: string;
}

export interface UserImage {
  _id: string;
  url: string;
  publicId: string;
  folder: string;
  format?: string;
  width?: number;
  height?: number;
  size?: number;
  uploadedBy: string;
  createdAt?: string;
  updatedAt?: string;
}