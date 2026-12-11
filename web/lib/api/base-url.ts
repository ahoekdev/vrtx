// The server calls the API directly; the browser goes through the /api rewrite in next.config.ts.
export const apiBaseUrl = typeof window === "undefined" ? process.env.API_URL : "/api";
