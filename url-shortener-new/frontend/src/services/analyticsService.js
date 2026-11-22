import { apiRequest } from "./api";

// { totalLinks, totalClicks, averageClicks }
export const getSummary = () => apiRequest("/analytics/summary");

// [{ _id, originalUrl, shortCode, createdAt, clicks }]
export const getLinkStats = () => apiRequest("/analytics/links");

// [{ date: '2026-11-16', clicks: 3 }, ...]
export const getClicksByDay = (days = 7) =>
  apiRequest(`/analytics/clicks-by-day?days=${days}`);