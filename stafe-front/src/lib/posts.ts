
import { PostsFeedResponse } from "@/types/post";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export async function getPostsFeed(
  cursor?: string,
  limit = 10,
): Promise<PostsFeedResponse> {
  const params = new URLSearchParams();

  params.set("limit", String(limit));

  if (cursor) {
    params.set("cursor", cursor);
  }

  const response = await fetch(
    `${API_URL}/posts/feed?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("No se pudieron obtener las publicaciones");
  }

  return response.json();
}

