const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
}

export interface ActivityEntry {
  timestamp: string;
  action: string;
  old_status: string | null;
  new_status: string | null;
  old_title: string | null;
  new_title: string | null;
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data.message === "string") {
      return data.message;
    }
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail)) {
      return data.detail.map((e: { msg: string }) => e.msg).join(", ");
    }
  } catch {
    // ignore parse errors
  }
  return response.statusText || "Request failed";
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = true,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (auth) {
    const token = localStorage.getItem("token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await parseError(response);
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false,
    ),

  getTasks: () => request<Task[]>("/tasks"),

  getTask: (id: number) => request<Task>(`/tasks/${id}`),

  createTask: (title: string) =>
    request<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify({ title }),
    }),

  updateTask: (id: number, title: string) =>
    request<Task>(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify({ title }),
    }),

  completeTask: (id: number) =>
    request<Task>(`/tasks/${id}/complete`, { method: "PUT" }),

  toggleTask: (id: number) =>
    request<Task>(`/tasks/${id}/toggle`, { method: "PATCH" }),

  deleteTask: (id: number) =>
    request<void>(`/tasks/${id}`, { method: "DELETE" }),

  getStats: () => request<TaskStats>("/tasks/stats"),

  getActivity: (id: number) =>
    request<ActivityEntry[]>(`/tasks/${id}/activity`),
};
