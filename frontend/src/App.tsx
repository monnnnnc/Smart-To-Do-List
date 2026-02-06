import { useState, useEffect, useCallback } from 'react';
import './App.css';
import { Task as TaskType, TaskState, Dependency, CreateTaskRequest, UpdateTaskRequest } from './types';
import { apiService } from './api';
import { FilterBar } from './components/FilterBar';
import { Task } from './components/Task';
import { TaskModal } from './components/TaskModal';
import { DependencyModal } from './components/DependencyModal';

function App() {
  const [tasks, setTasks] = useState<TaskType[]>([]);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<TaskState | 'all'>('all');
  
  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskType | undefined>();
  const [showDependencyModal, setShowDependencyModal] = useState(false);
  const [managingTask, setManagingTask] = useState<TaskType | undefined>();

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setError(null);
      const tasksData = await apiService.getTasks();
      setTasks(tasksData);
      
      // Build dependencies from task blockers field
      const deps: Dependency[] = [];
      let depId = 1;
      
      for (const task of tasksData) {
        // If the task has blockers, create dependency records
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
      
      setDependencies(deps);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle state changes with propagation
  const handleStateChange = async (taskId: number, newState: TaskState) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Don't allow changing backlog tasks
    if (task.state === 'backlog') {
      setError('Cannot change the status of a task in backlog');
      setTimeout(() => setError(null), 3000);
      return;
    }

    // Don't allow manually setting to backlog
    if (newState === 'backlog') {
      setError('Cannot manually set task to backlog state');
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      // Update the task state
      await apiService.updateTask(taskId, { state: newState });

      // Reload all data to get updated state and dependencies
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task');
      setTimeout(() => setError(null), 3000);
    }
  };

  // Create task
  const handleCreateTask = async (data: CreateTaskRequest) => {
    await apiService.createTask(data);
    await loadData();
  };

  // Update task
  const handleUpdateTask = async (data: UpdateTaskRequest) => {
    if (!editingTask) return;
    await apiService.updateTask(editingTask.id, data);
    await loadData();
  };

  // Delete task
  const handleDeleteTask = async (taskId: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await apiService.deleteTask(taskId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
      setTimeout(() => setError(null), 3000);
    }
  };

  // Open modals
  const openCreateModal = () => {
    setEditingTask(undefined);
    setShowTaskModal(true);
  };

  const openEditModal = (task: TaskType) => {
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const openDependencyModal = (task: TaskType) => {
    setManagingTask(task);
    setShowDependencyModal(true);
  };

  // Close modals
  const closeTaskModal = () => {
    setShowTaskModal(false);
    setEditingTask(undefined);
  };

  const closeDependencyModal = () => {
    setShowDependencyModal(false);
    setManagingTask(undefined);
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => 
    activeFilter === 'all' || task.state === activeFilter
  );

  // Get dependencies for a task
  const getTaskDependencies = (taskId: number): number[] => {
    return dependencies
      .filter(dep => dep.task_id === taskId)
      .map(dep => dep.depends_on_task_id);
  };

  // Get dependents for a task
  const getTaskDependents = (taskId: number): number[] => {
    return dependencies
      .filter(dep => dep.depends_on_task_id === taskId)
      .map(dep => dep.task_id);
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  const tasksMap = new Map(tasks.map(t => [t.id, t]));

  return (
    <>
      <h1>Smart To-Do List</h1>

      {error && <div className="error">{error}</div>}

      <FilterBar activeFilter={activeFilter} onFilterChange={setActiveFilter} />

      <div className="task-controls">
        <button onClick={openCreateModal}>+ Create New Task</button>
        <button onClick={loadData}>Refresh</button>
      </div>

      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks found</h3>
            <p>
              {activeFilter === 'all'
                ? 'Create your first task to get started'
                : `No tasks with status "${activeFilter}"`}
            </p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <Task
              key={task.id}
              task={task}
              dependencies={getTaskDependencies(task.id)}
              dependents={getTaskDependents(task.id)}
              allTasks={tasksMap}
              onStateChange={handleStateChange}
              onEdit={openEditModal}
              onDelete={handleDeleteTask}
              onManageDependencies={openDependencyModal}
            />
          ))
        )}
      </div>

      {showTaskModal && (
        <TaskModal
          task={editingTask}
          onSave={async (data) => {
            if (editingTask) {
              await handleUpdateTask(data);
            } else {
              await handleCreateTask(data as CreateTaskRequest);
            }
          }}
          onClose={closeTaskModal}
        />
      )}

      {showDependencyModal && managingTask && (
        <DependencyModal
          task={managingTask}
          allTasks={tasks}
          dependencies={dependencies}
          onClose={closeDependencyModal}
          onUpdate={loadData}
        />
      )}
    </>
  );
}

export default App;
