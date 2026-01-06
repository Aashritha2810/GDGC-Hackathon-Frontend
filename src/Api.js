const API_BASE = "http://localhost:5000";

let token = null;

export function setToken(newToken) {
  token = newToken;
}

function authHeaders() {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Login failed");
  setToken(data.token);
  return data;
}

export async function fetchPrescriptions() {
  const res = await fetch(`${API_BASE}/api/prescriptions`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load prescriptions");
  return res.json();
}

export async function fetchInsurance() {
  const res = await fetch(`${API_BASE}/api/insurance`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load insurance");
  return res.json();
}

export async function placeOrder(order) {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(order),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Order failed");
  return data;
}
