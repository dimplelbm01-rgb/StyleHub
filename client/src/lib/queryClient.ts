import { QueryClient } from "@tanstack/react-query";

// Base URL for API requests
const API_BASE_URL = import.meta.env.VITE_API_URL || "";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry on 401, 403, 404 errors
        if (error?.status === 401 || error?.status === 403 || error?.status === 404) {
          return false;
        }
        // Retry up to 3 times for other errors
        return failureCount < 3;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

type ApiRequestOptions = {
  on401?: "returnNull" | "throw";
};

// Function to handle 401 redirects
function handle401Redirect() {
  // Check if we're not already on the auth page to avoid infinite redirects
  if (!window.location.pathname.includes('/auth')) {
    // Store the current location to redirect back after login
    const currentPath = window.location.pathname + window.location.search;
    const redirectUrl = currentPath !== '/' ? `?redirect=${encodeURIComponent(currentPath)}` : '';
    window.location.href = `/auth${redirectUrl}`;
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: any,
  options: ApiRequestOptions = {}
): Promise<Response> {
  const { on401 = "throw" } = options;

  const config: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  };

  if (data && method !== "GET") {
    config.body = JSON.stringify(data);
  }

  const response = await fetch(`${API_BASE_URL}${url}`, config);

  if (!response.ok) {
    if (response.status === 401) {
      if (on401 === "returnNull") {
        throw new Error("Unauthorized");
      }

      // Redirect to auth page on 401 for most cases
      handle401Redirect();

      const errorText = await response.text();
      throw new Error(errorText || "Unauthorized");
    }

    const errorText = await response.text();
    throw new Error(errorText || `HTTP ${response.status}`);
  }

  return response;
}

// export function getQueryFn(options: ApiRequestOptions = {}) {
//   console.log("vdhwdklkisowksql,m")
//   return async ({ queryKey }: { queryKey: readonly string[] }) => {
//       console.log("vdhwdklkisowksql,m")
//     const [url , params] = queryKey;
//     console.log("prams",params)
//     try {
//       const response = await apiRequest("GET", url, params, options);
//       return await response.json();
//     } catch (error: any) {
//       if (options.on401 === "returnNull" && error.message === "Unauthorized") {
//         return null;
//       }
//       throw error;
//     }
//   };
// }

export function getQueryFn(options: ApiRequestOptions = {}) {
  return async ({ queryKey }: { queryKey: readonly [string, Record<string, any>?] }) => {
    const [url, params] = queryKey;
    console.log("url", url);
    console.log("params", params);

    let finalUrl = url;

    // agar params diye gaye hain to query string bana lo
    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params as Record<string, string>);
      finalUrl += `?${searchParams.toString()}`;
    }

    try {
      const response = await apiRequest("GET", finalUrl, undefined, options);
      return await response.json();
    } catch (error: any) {
      if (options.on401 === "returnNull" && error.message === "Unauthorized") {
        return null;
      }
      throw error;
    }
  };
}

