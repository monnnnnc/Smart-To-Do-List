import React, { useState } from 'react';
import { Task, Dependency } from '../types';
import { wouldCreateCycle } from '../dependencyLogic';
import { apiService } from '../api';

interface DependencyModalProps {
  task: Task;
  allTasks: Task[];
  dependencies: Dependency[];
  onClose: () => void;
  onUpdate: () => void;
}

export const DependencyModal: React.FC<DependencyModalProps> = ({
  task,
  allTasks,
  dependencies,
  onClose,
  onUpdate,
}) => {
  const [selectedTaskId, setSelectedTaskId] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const taskDependencies = dependencies.filter(dep => dep.task_id === task.id);
  const taskDependents = dependencies.filter(dep => dep.depends_on_task_id === task.id);

  const availableTasks = allTasks.filter(
    t => t.id !== task.id && !taskDependencies.some(dep => dep.depends_on_task_id === t.id)
  );

  const handleAddDependency = async () => {
    if (!selectedTaskId) {
      setError('Please select a task');
      return;
    }

    // Check for cycles
    if (wouldCreateCycle(task.id, Number(selectedTaskId), dependencies)) {
      setError('Adding this dependency would create a cycle');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await apiService.addDependency(task.id, Number(selectedTaskId));
      setSelectedTaskId('');
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add dependency');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveDependency = async (blockerId: number) => {
    setLoading(true);
    setError(null);

    try {
      await apiService.removeDependency(task.id, blockerId);
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove dependency');
    } finally {
      setLoading(false);
    }
  };

  const getTaskById = (id: number) => allTasks.find(t => t.id === id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Manage Dependencies for "{task.title}"</h2>

        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <h3>Current Dependencies</h3>
          {taskDependencies.length === 0 ? (
            <p style={{ color: '#888', fontSize: '0.875rem' }}>
              This task has no dependencies
            </p>
          ) : (
            <div className="dependency-list">
              {taskDependencies.map((dep) => {
                const depTask = getTaskById(dep.depends_on_task_id);
                return depTask ? (
                  <div key={dep.id} className="dependency-item">
                    <span>{depTask.title}</span>
                    <button
                      onClick={() => handleRemoveDependency(dep.depends_on_task_id)}
                      disabled={loading}
                    >
                      Remove
                    </button>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>

        <div className="form-group">
          <h3>Tasks Blocked by This Task</h3>
          {taskDependents.length === 0 ? (
            <p style={{ color: '#888', fontSize: '0.875rem' }}>
              No tasks depend on this task
            </p>
          ) : (
            <div className="dependency-list">
              {taskDependents.map((dep) => {
                const depTask = getTaskById(dep.task_id);
                return depTask ? (
                  <div key={dep.id} className="dependency-item">
                    <span>{depTask.title}</span>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>

        <div className="form-group">
          <h3>Add Dependency</h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value ? Number(e.target.value) : '')}
              disabled={loading || availableTasks.length === 0}
              style={{ flex: 1 }}
            >
              <option value="">
                {availableTasks.length === 0
                  ? 'No available tasks'
                  : 'Select a task this depends on'}
              </option>
              {availableTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddDependency}
              disabled={loading || !selectedTaskId || availableTasks.length === 0}
            >
              Add
            </button>
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};
