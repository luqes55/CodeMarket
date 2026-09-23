
export type PostType = "post" | "promotion" | "event";

export interface PostAuthor {
  _id: string;
  name?: string;
  email?: string;
}

export interface PostBusiness {
  _id: string;
  name?: string;
  description?: string;
  phone?: string;
  address?: string;
  category?: unknown;
}

export interface Post {
  _id: string;
  authorModel: "User" | "Business";
  author: PostAuthor;
  business?: PostBusiness;
  type: PostType;
  content: string;
  images: string[];
  likesCount: number;
  commentsCount: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PostsFeedResponse {
  posts: Post[];
  nextCursor: string | null;
}
