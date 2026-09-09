export async function apiFetch<T>(
  token: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001/api";

  const isFormData =
    init?.body instanceof FormData;

  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`,
    {
      ...init,
      headers: {
        ...(isFormData
          ? {}
          : {
              "Content-Type": "application/json",
            }),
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