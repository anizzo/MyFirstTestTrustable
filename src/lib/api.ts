import type { Client, Project, Task } from "@/lib/types";

class ApiError extends Error {}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  const raw = await response.json().catch(() => ({}));
  const data = raw && typeof raw === "object" && "body" in raw ? (raw as any).body : raw;
  if (!response.ok || data?.ok === false || data?.error) {
    throw new ApiError(data?.error || `Richiesta non riuscita (${response.status})`);
  }
  return data as T;
}

// Clients
export const listClients = () =>
  request<{ ok: true; clients: Client[] }>("/api/my/v1/clients").then((r) => r.clients);

export const createClient = (payload: Partial<Client>) =>
  request<{ ok: true; client: Client }>("/api/my/v1/clients", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.client);

export const updateClient = (id: number, payload: Partial<Client>) =>
  request<{ ok: true; client: Client }>(`/api/my/v1/clients/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => r.client);

export const deleteClient = (id: number) =>
  request<{ ok: true }>(`/api/my/v1/clients/${id}`, { method: "DELETE" });

export const getClient = (id: number) =>
  request<{ ok: true; client: Client }>(`/api/my/v1/clients/${id}`).then((r) => r.client);

// Projects
export const listProjects = (clientId?: number) =>
  request<{ ok: true; projects: Project[] }>(
    clientId ? `/api/my/v1/projects?client_id=${clientId}` : "/api/my/v1/projects",
  ).then((r) => r.projects);

export const getProject = (id: number) =>
  request<{ ok: true; project: Project }>(`/api/my/v1/projects/${id}`).then((r) => r.project);

export const createProject = (payload: Partial<Project>) =>
  request<{ ok: true; project: Project }>("/api/my/v1/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.project);

export const updateProject = (id: number, payload: Partial<Project>) =>
  request<{ ok: true; project: Project }>(`/api/my/v1/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => r.project);

export const deleteProject = (id: number) =>
  request<{ ok: true }>(`/api/my/v1/projects/${id}`, { method: "DELETE" });

// Tasks
export const listTasks = (projectId: number) =>
  request<{ ok: true; tasks: Task[] }>(`/api/my/v1/tasks?project_id=${projectId}`).then(
    (r) => r.tasks,
  );

export const createTask = (payload: {
  project_id: number;
  parent_id?: number | null;
  title: string;
  description?: string | null;
  priority?: string;
  due_date?: string | null;
}) =>
  request<{ ok: true; task: Task }>("/api/my/v1/tasks", {
    method: "POST",
    body: JSON.stringify(payload),
  }).then((r) => r.task);

export const updateTask = (id: number, payload: Partial<Task>) =>
  request<{ ok: true; task: Task }>(`/api/my/v1/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  }).then((r) => r.task);

export const deleteTask = (id: number) =>
  request<{ ok: true }>(`/api/my/v1/tasks/${id}`, { method: "DELETE" });

export { ApiError };
