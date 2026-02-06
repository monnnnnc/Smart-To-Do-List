import { Task, TaskState, Dependency } from './types';

/**
 * Evaluates if a task should be blocked based on its dependencies
 * A task is blocked if ANY of its dependencies is not 'done'
 */
export function isTaskBlocked(
  task: Task,
  dependencies: Dependency[],
  allTasks: Map<number, Task>
): boolean {
  const taskDeps = dependencies.filter(dep => dep.task_id === task.id);
  
  if (taskDeps.length === 0) {
    return false;
  }

  return taskDeps.some(dep => {
    const dependsOnTask = allTasks.get(dep.depends_on_task_id);
    return dependsOnTask?.state !== 'done';
  });
}

/**
 * Evaluates if a task is actionable (all dependencies are 'done')
 */
export function isTaskActionable(
  task: Task,
  dependencies: Dependency[],
  allTasks: Map<number, Task>
): boolean {
  const taskDeps = dependencies.filter(dep => dep.task_id === task.id);
  
  if (taskDeps.length === 0) {
    return true;
  }

  return taskDeps.every(dep => {
    const dependsOnTask = allTasks.get(dep.depends_on_task_id);
    return dependsOnTask?.state === 'done';
  });
}

/**
 * Determines the correct state for a task based on dependency rules
 * Returns the new state if it needs to change, or null if no change needed
 */
export function evaluateTaskState(
  task: Task,
  dependencies: Dependency[],
  allTasks: Map<number, Task>
): TaskState | null {
  const blocked = isTaskBlocked(task, dependencies, allTasks);
  const actionable = isTaskActionable(task, dependencies, allTasks);

  // If task should be blocked but isn't
  if (blocked && task.state !== 'blocked') {
    return 'blocked';
  }

  // If task is blocked but should be actionable, move to todo
  if (!blocked && task.state === 'blocked' && actionable) {
    return 'todo';
  }

  return null;
}

/**
 * Gets all tasks that depend on a given task (downstream dependents)
 */
export function getDependentTasks(
  taskId: number,
  dependencies: Dependency[]
): number[] {
  return dependencies
    .filter(dep => dep.depends_on_task_id === taskId)
    .map(dep => dep.task_id);
}

/**
 * Recursively propagates state changes through all downstream dependents
 * Returns a map of task IDs to their new states
 */
export function propagateStateChanges(
  changedTaskId: number,
  tasks: Map<number, Task>,
  dependencies: Dependency[]
): Map<number, TaskState> {
  const stateChanges = new Map<number, TaskState>();
  const visited = new Set<number>();
  const queue: number[] = [changedTaskId];

  while (queue.length > 0) {
    const currentTaskId = queue.shift()!;
    
    if (visited.has(currentTaskId)) {
      continue;
    }
    visited.add(currentTaskId);

    // Get all tasks that depend on this task
    const dependents = getDependentTasks(currentTaskId, dependencies);

    for (const dependentId of dependents) {
      const dependentTask = tasks.get(dependentId);
      if (!dependentTask) continue;

      // Evaluate what the dependent's state should be
      const newState = evaluateTaskState(dependentTask, dependencies, tasks);
      
      if (newState && newState !== dependentTask.state) {
        stateChanges.set(dependentId, newState);
        
        // Update the task in our working map for further evaluation
        const updatedTask = { ...dependentTask, state: newState };
        tasks.set(dependentId, updatedTask);
        
        // Add to queue to check its dependents
        queue.push(dependentId);
      }
    }
  }

  return stateChanges;
}

/**
 * Detects if adding a dependency would create a cycle
 * Uses DFS to detect cycles in the dependency graph
 */
export function wouldCreateCycle(
  taskId: number,
  dependsOnTaskId: number,
  dependencies: Dependency[]
): boolean {
  // If a task depends on itself, that's a cycle
  if (taskId === dependsOnTaskId) {
    return true;
  }

  // Add the proposed dependency temporarily to check for cycles
  const testDependencies = [
    ...dependencies,
    { 
      id: -1, 
      task_id: taskId, 
      depends_on_task_id: dependsOnTaskId,
      created_at: new Date().toISOString()
    }
  ];

  const visited = new Set<number>();
  const recursionStack = new Set<number>();

  function hasCycle(currentId: number): boolean {
    if (recursionStack.has(currentId)) {
      return true;
    }
    if (visited.has(currentId)) {
      return false;
    }

    visited.add(currentId);
    recursionStack.add(currentId);

    // Get all tasks that the current task depends on (using test dependencies)
    const deps = testDependencies.filter(dep => dep.task_id === currentId);
    
    for (const dep of deps) {
      if (hasCycle(dep.depends_on_task_id)) {
        return true;
      }
    }

    recursionStack.delete(currentId);
    return false;
  }

  // Check for cycles starting from the task with new dependency
  return hasCycle(taskId);
}

/**
 * Validates if a state transition is allowed
 */
export function canTransitionToState(
  task: Task,
  newState: TaskState,
  dependencies: Dependency[],
  allTasks: Map<number, Task>
): { allowed: boolean; reason?: string } {
  // Cannot manually set to blocked
  if (newState === 'blocked') {
    return { allowed: false, reason: 'Cannot manually set task to blocked state' };
  }

  // Cannot change blocked tasks
  if (task.state === 'blocked') {
    return { allowed: false, reason: 'Cannot change the status of a blocked task' };
  }

  // Check if task is actionable
  if (!isTaskActionable(task, dependencies, allTasks)) {
    return { allowed: false, reason: 'Task has unmet dependencies' };
  }

  return { allowed: true };
}
