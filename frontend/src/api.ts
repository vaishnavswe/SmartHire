const BASE = "/api";

function authHeaders(): Record<string, string> {
  const token = localStorage.getItem("access");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(url: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers: { ...authHeaders(), ...options.headers },
  });
  if (res.status === 401) {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("role");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res;
}

export async function register(username: string, password: string, role: string) {
  const res = await fetch(`${BASE}/auth/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, role }),
  });
  return res.json();
}

export async function login(username: string, password: string) {
  const res = await fetch(`${BASE}/auth/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Invalid credentials");
  const data = await res.json();
  localStorage.setItem("access", data.access);
  localStorage.setItem("refresh", data.refresh);
  const me = await request("/auth/me/");
  const user = await me.json();
  localStorage.setItem("role", user.role);
  return user;
}

export function logout() {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh");
  localStorage.removeItem("role");
}

export function getRole() {
  return localStorage.getItem("role");
}

export function isLoggedIn() {
  return !!localStorage.getItem("access");
}

export async function getJobs() {
  const res = await request("/jobs/");
  return res.json();
}

export async function getJob(id: number) {
  const res = await request(`/jobs/${id}/`);
  return res.json();
}

export async function applyToJob(jobId: number, file: File) {
  const form = new FormData();
  form.append("resume", file);
  const res = await request(`/jobs/${jobId}/apply/`, { method: "POST", body: form });
  return res.json();
}

export async function createJob(data: Record<string, string>) {
  const res = await request("/jobs/create/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function getRecruiterJobs() {
  const res = await request("/recruiter/jobs/");
  return res.json();
}

export async function getRecruiterJobApplications(jobId: number) {
  const res = await request(`/recruiter/jobs/${jobId}/applications/`);
  return res.json();
}
