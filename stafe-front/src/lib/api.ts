
const VISITOR_STORAGE_KEY = "stafe_visitor_id";

function getVisitorId(): string {
  if (typeof window === "undefined") {
    return "";
  }

  let visitorId =
    window.localStorage.getItem(
      VISITOR_STORAGE_KEY,
    );

  if (!visitorId) {
    visitorId = crypto.randomUUID();

    window.localStorage.setItem(
      VISITOR_STORAGE_KEY,
      visitorId,
    );
  }

  return visitorId;
}

export async function apiFetch<T>(
  token: string | null | undefined,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001/api";

  const isFormData =
    init?.body instanceof FormData;

  const visitorId = getVisitorId();

  const headers: HeadersInit = {
    ...(isFormData
      ? {}
      : {
          "Content-Type": "application/json",
        }),
    ...(visitorId
      ? {
          "X-Visitor-Id": visitorId,
        }
      : {}),
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
    ...(init?.headers || {}),
  };

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
    {
      ...init,
      headers,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      message || `API error ${response.status}`,
    );
  }

  return response.json();
}