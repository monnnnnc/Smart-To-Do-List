import React from 'react';
import { TaskState } from '../types';

interface FilterBarProps {
  activeFilter: TaskState | 'all';
  onFilterChange: (filter: TaskState | 'all') => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  activeFilter,
  onFilterChange,
}) => {
  const filters: { value: TaskState | 'all'; label: string }[] = [
    { value: 'all', label: 'All Tasks' },
    { value: 'todo', label: 'To Do' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
    { value: 'backlog', label: 'Backlog' },
  ];

  return (
    <div className="filter-bar">
      <span>Filter by state:</span>
      {filters.map((filter) => (
        <button
          key={filter.value}
          className={activeFilter === filter.value ? 'active' : ''}
          onClick={() => onFilterChange(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
};
