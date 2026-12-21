export const API_URL = (
  import.meta.env.VITE_API_URL || "https://full-stack-server-3jne.onrender.com"
)
  .trim()
  .replace(/\/+$/, "");
