
import { apiRequest } from "./api";

export const createUrl = (originalUrl) => {
  return apiRequest("/urls", {
    method: "POST",
    body: JSON.stringify({ originalUrl }),
  });
};

export const getUrls = (page = 1, limit = 10, search = "") => {
  const params = new URLSearchParams({
    page,
    limit,
    search,
  });

  return apiRequest(`/urls?${params.toString()}`);
};

export const getUrlById = (id) => {
  return apiRequest(`/urls/${id}`);
};

export const updateUrl = (id, originalUrl) => {
  return apiRequest(`/urls/${id}`, {
    method: "PUT",
    body: JSON.stringify({ originalUrl }),
  });
};

export const deleteUrl = (id) => {
  return apiRequest(`/urls/${id}`, {
    method: "DELETE",
  });
};
