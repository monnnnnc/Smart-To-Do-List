import React from 'react';
import { Task as TaskType, TaskState } from '../types';

interface TaskProps {
  task: TaskType;
  dependencies: number[];
  dependents: number[];
  allTasks: Map<number, TaskType>;
  onStateChange: (taskId: number, newState: TaskState) => void;
  onEdit: (task: TaskType) => void;
  onDelete: (taskId: number) => void;
  onManageDependencies: (task: TaskType) => void;
}

export const Task: React.FC<TaskProps> = ({
  task,
  dependencies,
  dependents,
  allTasks,
  onStateChange,
  onEdit,
  onDelete,
  onManageDependencies,
}) => {
  const canChangeState = task.state !== 'backlog';

  const stateButtons: { state: TaskState; label: string }[] = [
    { state: 'todo', label: 'To Do' },
    { state: 'in_progress', label: 'In Progress' },
    { state: 'done', label: 'Done' },
  ];

  const formatState = (state: TaskState): string => {
    return state.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <div className={`task-card ${task.state}`}>
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <span className={`task-state ${task.state}`}>
          {formatState(task.state)}
        </span>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      {dependencies.length > 0 && (
        <div className="task-dependencies">
          <h4>Depends on:</h4>
          <div className="dependency-list">
            {dependencies.map((depId) => {
              const depTask = allTasks.get(depId);
              return depTask ? (
                <div key={depId} className="dependency-item">
                  <span>
                    {depTask.title} -{' '}
                    <span className={`task-state ${depTask.state}`}>
                      {formatState(depTask.state)}
                    </span>
                  </span>
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}

      {dependents.length > 0 && (
        <div className="task-dependencies">
          <h4>Blocks:</h4>
          <div className="dependency-list">
            {dependents.map((depId) => {
              const depTask = allTasks.get(depId);
              return depTask ? (
                <div key={depId} className="dependency-item">
                  <span>
                    {depTask.title} -{' '}
                    <span className={`task-state ${depTask.state}`}>
                      {formatState(depTask.state)}
                    </span>
                  </span>
                </div>
              ) : null;
            })}
          </div>
        </div>
      )}

      <div className="task-actions">
        {canChangeState &&
          stateButtons.map(({ state, label }) => (
            <button
              key={state}
              onClick={() => onStateChange(task.id, state)}
              disabled={task.state === state}
            >
              {label}
            </button>
          ))}
        
        {!canChangeState && (
          <div style={{ fontSize: '0.875rem', color: '#ff6b6b' }}>
            This task is in backlog and cannot be changed
          </div>
        )}

        <button onClick={() => onManageDependencies(task)}>
          Dependencies
        </button>
        <button onClick={() => onEdit(task)}>Edit</button>
        <button onClick={() => onDelete(task.id)} style={{ marginLeft: 'auto' }}>
          Delete
        </button>
      </div>
    </div>
  );
};
