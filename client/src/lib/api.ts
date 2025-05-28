import { queryClient } from "./queryClient";

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }

  return res;
}

export async function apiGet<T>(url: string): Promise<T> {
  const res = await apiRequest("GET", url);
  return res.json();
}

export async function apiPost<T>(url: string, data: unknown): Promise<T> {
  const res = await apiRequest("POST", url, data);
  return res.json();
}

export async function apiPut<T>(url: string, data: unknown): Promise<T> {
  const res = await apiRequest("PUT", url, data);
  return res.json();
}

export async function apiDelete(url: string): Promise<void> {
  await apiRequest("DELETE", url);
}

// Utility function to invalidate queries after mutations
export function invalidateQueries(queryKey: string | string[]) {
  queryClient.invalidateQueries({ 
    queryKey: Array.isArray(queryKey) ? queryKey : [queryKey] 
  });
}

// Helper for handling API errors
export function handleApiError(error: any) {
  console.error("API Error:", error);
  
  if (error.message.includes("401")) {
    // Handle unauthorized
    return "Authentication required";
  } else if (error.message.includes("403")) {
    // Handle forbidden
    return "Access denied";
  } else if (error.message.includes("404")) {
    // Handle not found
    return "Resource not found";
  } else if (error.message.includes("422")) {
    // Handle validation error
    return "Invalid data provided";
  } else if (error.message.includes("500")) {
    // Handle server error
    return "Server error occurred";
  } else {
    // Generic error
    return "An unexpected error occurred";
  }
}
