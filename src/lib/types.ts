export type ProjectStatus = "active" | "on_hold" | "completed";
export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Client {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  notes: string | null;
  created_at: string | null;
}

export interface Project {
  id: number;
  client_id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  due_date: string | null;
  created_at: string | null;
  client_name: string;
}

export interface Task {
  id: number;
  project_id: number;
  parent_id: number | null;
  level: 1 | 2 | 3;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  position: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface TaskNode extends Task {
  children: TaskNode[];
}
