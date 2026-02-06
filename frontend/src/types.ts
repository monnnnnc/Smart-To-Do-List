// Task state types
export type TaskState = 'todo' | 'in_progress' | 'done' | 'backlog';

// Task interface matching the backend API
export interface Task {
  id: number;
  title: string;
  description?: string;
  state: TaskState;
  created_at: string;
  updated_at: string;
  blockers?: number[];
  dependents?: number[];
}

// Dependency interface
export interface Dependency {
  id: number;
  task_id: number;
  depends_on_task_id: number;
  created_at: string;
}

// API response types
export interface TaskResponse extends Task {
  dependencies?: number[];
  dependents?: number[];
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  state?: TaskState;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  state?: TaskState;
}

export interface CreateDependencyRequest {
  task_id: number;
  depends_on_task_id: number;
}

// WebSocket event types
export type WebSocketEventType =
  | 'task.created'
  | 'task.updated'
  | 'task.state_changed'
  | 'dependency.added'
  | 'dependency.removed';

export interface WebSocketEvent {
  type: WebSocketEventType;
  data: Task | Dependency;
}

// API error response
export interface APIError {
  detail: string;
}
