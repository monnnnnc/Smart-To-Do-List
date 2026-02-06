import {
  Task,
  Dependency,
  CreateTaskRequest,
  UpdateTaskRequest,
  APIError,
  TaskState
} from './types';

const API_BASE_URL = '/api';

class APIService {
  // Map backend state format to frontend format
  private normalizeTaskState(backendState: string): TaskState {
    const stateMap: Record<string, TaskState> = {
      'TODO': 'todo',
      'IN_PROGRESS': 'in_progress',
      'DONE': 'done',
      'BACKLOG': 'backlog',
      'todo': 'todo',
      'in_progress': 'in_progress',
      'done': 'done',
      'backlog': 'backlog'
    };
    return stateMap[backendState] || 'todo';
  }

  // Map frontend state format to backend format
  private denormalizeTaskState(frontendState: TaskState): string {
    const stateMap: Record<TaskState, string> = {
      'todo': 'TODO',
      'in_progress': 'IN_PROGRESS',
      'done': 'DONE',
      'backlog': 'BACKLOG'
    };
    return stateMap[frontendState];
  }

  // Normalize a task object from backend format
  private normalizeTask(task: any): Task {
    return {
      ...task,
      state: this.normalizeTaskState(task.state)
    };
  }

  private async fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      });

      if (!response.ok) {
        const error: APIError = await response.json().catch(() => ({
          detail: `HTTP error! status: ${response.status}`,
        }));
        throw new Error(error.detail || `HTTP error! status: ${response.status}`);
      }

      // Handle empty responses (e.g., DELETE)
      const text = await response.text();
      if (!text || text.trim() === '') {
        return {} as T;
      }

      return JSON.parse(text);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unexpected error occurred');
    }
  }

  // Task endpoints
  async getTasks(): Promise<Task[]> {
    const tasks = await this.fetchJSON<any[]>(`${API_BASE_URL}/tasks`);
    return tasks.map(task => this.normalizeTask(task));
  }

  async getTask(id: number): Promise<Task> {
    const task = await this.fetchJSON<any>(`${API_BASE_URL}/tasks/${id}`);
    return this.normalizeTask(task);
  }

  async createTask(data: CreateTaskRequest): Promise<Task> {
    const payload = {
      ...data,
      state: data.state ? this.denormalizeTaskState(data.state) : 'TODO'
    };
    const task = await this.fetchJSON<any>(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return this.normalizeTask(task);
  }

  async updateTask(id: number, data: UpdateTaskRequest): Promise<Task> {
    const payload: any = { ...data };
    if (data.state) {
      payload.state = this.denormalizeTaskState(data.state);
    }
    const task = await this.fetchJSON<any>(`${API_BASE_URL}/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return this.normalizeTask(task);
  }

  async deleteTask(id: number): Promise<void> {
    await this.fetchJSON<void>(`${API_BASE_URL}/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // Dependency endpoints
  async getDependencies(taskId: number): Promise<Dependency[]> {
    // Dependencies are included in task object as blockers array
    const task = await this.getTask(taskId);
    const deps: Dependency[] = [];
    if (task.blockers && Array.isArray(task.blockers)) {
      task.blockers.forEach((blockerId, index) => {
        deps.push({
          id: index + 1,
          task_id: taskId,
          depends_on_task_id: blockerId,
          created_at: new Date().toISOString()
        });
      });
    }
    return deps;
  }

  async addDependency(taskId: number, blockerId: number): Promise<void> {
    await this.fetchJSON<void>(
      `${API_BASE_URL}/dependencies/${taskId}/blockers/${blockerId}`,
      {
        method: 'POST',
      }
    );
  }

  async removeDependency(taskId: number, blockerId: number): Promise<void> {
    await this.fetchJSON<void>(
      `${API_BASE_URL}/dependencies/${taskId}/blockers/${blockerId}`,
      {
        method: 'DELETE',
      }
    );
  }

  async getAllDependencies(): Promise<Dependency[]> {
    // Build dependencies from all tasks
    const tasks = await this.getTasks();
    const deps: Dependency[] = [];
    let depId = 1;
    
    for (const task of tasks) {
      if (task.blockers && Array.isArray(task.blockers)) {
        for (const blockerId of task.blockers) {
          deps.push({
            id: depId++,
            task_id: task.id,
            depends_on_task_id: blockerId,
            created_at: new Date().toISOString()
          });
        }
      }
    }
    
    return deps;
  }
}

export const apiService = new APIService();
