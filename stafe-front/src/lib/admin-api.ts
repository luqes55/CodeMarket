
export type AdminUser = {
  _id: string;
  clerkId: string;
  name?: string;
  email?: string;
  phone?: string;
  role: "Cliente" | "ADMIN";
  createdAt?: string;
  updatedAt?: string;
};

export type AdminBusiness = {
  _id: string;
  name?: string;
  description?: string;
  phone?: string;
  address?: string;
  image?: string;
  active?: boolean;

  category?: {
    name?: string;
  };

  owner?: {
    name?: string;
    email?: string;
  };
};

export type AdminProduct = {
  _id: string;
  name?: string;
  description?: string;
  price?: number;
  image?: string;
  active?: boolean;

  business?: {
    _id?: string;
    name?: string;
  };
};

export type AdminPost = {
  _id: string;
  content?: string;
  createdAt?: string;
};

export type AdminDashboard = {
  totals: {
    users: number;
    businesses: number;
    products: number;
    categories: number;
    posts: number;
    comments: number;
  };

  active: {
    businesses: number;
    products: number;
  };

  recent: {
    users: AdminUser[];
    businesses: AdminBusiness[];
    posts: AdminPost[];
  };
};

export async function adminFetch<T>(
  token: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
    {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init?.headers || {}),
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      message || `API error ${response.status}`
    );
  }

  return response.json();
}
