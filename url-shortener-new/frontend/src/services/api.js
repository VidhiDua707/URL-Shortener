const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Short links are served by the BACKEND (e.g. http://localhost:5000/Ab3xYz),
// so the Shorten page must build links with this value, not window.location.origin
export const BACKEND_URL =
  API_BASE_URL.replace(/\/api\/?$/, "") || window.location.origin;

export const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  // the server may reply with something that is not JSON
  const data = await response.json().catch(() => ({}));

  // Token expired/invalid on a protected request -> log the user out
  // (login/register also return 401 for wrong password, so skip /auth/ calls)
  if (response.status === 401 && token && !endpoint.startsWith("/auth/")) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Session expired. Please login again.");
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};