import fallbackInsights from "./insights.json";

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`The model answered with an error (${response.status}).`);
  }
  return response.json();
}

export function predict(passenger, signal) {
  return request("/predict", { method: "POST", body: JSON.stringify(passenger), signal });
}

export function recommend(passenger, signal) {
  return request("/recommend", { method: "POST", body: JSON.stringify(passenger), signal });
}

export async function getInsights() {
  try {
    return await request("/insights");
  } catch {
    return fallbackInsights;
  }
}

export { fallbackInsights };
