# Smart To-Do List - Dependency-Aware Task Manager

A React + TypeScript frontend application for managing tasks with dependency awareness and automatic state propagation.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Docker Desktop (for backend)

### Backend Setup

1. Ensure Docker Desktop is running
2. Navigate to the project root directory
3. Start the backend services:
```bash
docker compose up -d
```

4. Verify the backend is running by visiting: http://localhost:8000/docs

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit: http://localhost:3000

## 📋 Features

### Mandatory Features Implemented ✅

1. **Task Display**: View all tasks with their title and current state
2. **State Filtering**: Filter tasks by state (todo, in_progress, done, blocked)
3. **Dependency Rules**: Full implementation of blocking/actionable logic with recursive propagation
4. **State Editing**: Edit task status directly from the UI
5. **TypeScript**: Fully typed codebase with strict type checking

### Optional Enhancements ✅

1. **Task Creation & Editing**: Full CRUD operations for tasks
2. **Dependency Management**: UI to add/remove task dependencies
3. **Cycle Detection**: Prevents circular dependencies with user-friendly messaging
4. **Error Handling**: All API errors are displayed in a user-friendly format

## 🧠 Architecture & Approach

### Dependency Evaluation Logic

The application implements a sophisticated dependency evaluation system in `dependencyLogic.ts`:

#### Key Algorithms

1. **Blocked State Detection** (`isTaskBlocked`)
   - Checks if any dependency is not in 'done' state
   - Time complexity: O(d) where d = number of dependencies

2. **Actionable State Detection** (`isTaskActionable`)
   - Verifies all dependencies are in 'done' state
   - Time complexity: O(d)

3. **State Propagation** (`propagateStateChanges`)
   - Uses BFS (Breadth-First Search) to traverse dependency graph
   - Propagates state changes recursively to all downstream dependents
   - Continues until system reaches stable state
   - Time complexity: O(V + E) where V = tasks, E = dependencies

4. **Cycle Detection** (`wouldCreateCycle`)
   - Uses DFS (Depth-First Search) with recursion stack
   - Prevents circular dependencies before they're created
   - Time complexity: O(V + E)

#### Automatic Transition Rules

- **Blocked → Todo**: When all dependencies become 'done', blocked tasks automatically transition to 'todo'
- **Any State → Blocked**: When a dependency becomes not 'done', dependent tasks immediately transition to 'blocked'
- **Propagation**: Changes cascade through all downstream dependents recursively

### Data Structures

1. **Task Map**: `Map<number, Task>` for O(1) task lookups during propagation
2. **Dependency Array**: Array of dependency relationships for flexible filtering
3. **Visited Set**: Tracks processed tasks during propagation to avoid redundant work
4. **Queue**: BFS queue for systematic propagation traversal

### State Management

- **Local React State**: Using `useState` for simple, predictable state management
- **Effect Hooks**: `useEffect` for data loading and synchronization
- **Callback Optimization**: `useCallback` to prevent unnecessary re-renders

### API Integration

- **Service Layer** (`api.ts`): Centralized API calls with error handling
- **Proxy Configuration**: Vite proxy routes `/api` → `http://localhost:8000`
- **Type Safety**: All API responses typed with TypeScript interfaces

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── Task.tsx         # Individual task card
│   │   ├── FilterBar.tsx    # State filter controls
│   │   ├── TaskModal.tsx    # Create/edit task modal
│   │   └── DependencyModal.tsx  # Manage dependencies
│   ├── api.ts              # API service layer
│   ├── types.ts            # TypeScript type definitions
│   ├── dependencyLogic.ts  # Core dependency algorithms
│   ├── App.tsx             # Main application component
│   ├── App.css             # Application styles
│   ├── main.tsx            # Application entry point
│   └── index.css           # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## 🎯 Key Design Decisions

### 1. Component Architecture
- **Separation of Concerns**: Logic separated into pure functions (dependency logic) and UI components
- **Composition**: Small, focused components for maintainability
- **Props Drilling**: Acceptable for this app size; Context API would be next step for larger apps

### 2. Dependency Logic
- **Pure Functions**: All dependency logic is stateless and testable
- **Immutability**: State updates create new objects rather than mutating
- **Eager Propagation**: Immediately propagate changes for consistency

### 3. Error Handling
- **User-Friendly Messages**: API errors translated to readable format
- **Validation**: Client-side validation before API calls
- **Auto-Dismiss**: Temporary errors automatically clear after 3 seconds

### 4. UI/UX
- **Visual States**: Color-coded task states for quick recognition
- **Inline Actions**: State transitions directly on task cards
- **Confirmation**: Delete operations require confirmation
- **Loading States**: Visual feedback during async operations

## 🔄 Trade-offs & Assumptions

### Trade-offs

1. **Full Page Reload vs Optimistic Updates**
   - **Chosen**: Full reload after state changes
   - **Reason**: Ensures consistency with backend, especially after propagation
   - **Alternative**: Optimistic updates would be faster but risk inconsistency

2. **Client-Side vs Server-Side Propagation**
   - **Chosen**: Calculate propagation client-side, then apply to server
   - **Reason**: Backend may not handle propagation; client ensures consistency
   - **Assumption**: Backend accepts state updates without additional validation

3. **State Management Library**
   - **Chosen**: React's built-in state
   - **Reason**: Sufficient for app complexity; keeps bundle small
   - **Alternative**: Redux/Zustand for larger apps with more complex state

4. **WebSocket Integration**
   - **Not Implemented**: Optional feature
   - **Reason**: Focused on core requirements first
   - **Future**: Would enable real-time updates across multiple users

### Assumptions

1. Backend API follows RESTful conventions
2. Backend persists task states correctly
3. No authentication required for this assessment
4. Single-user scenario (no concurrent editing concerns)
5. Backend returns full task objects after updates

## 🚧 Future Improvements

### With More Time

1. **WebSocket Integration**
   - Real-time updates when other users make changes
   - Live propagation notifications

2. **Testing**
   - Unit tests for dependency logic functions
   - Integration tests for API service
   - Component tests with React Testing Library
   - E2E tests with Playwright

3. **Performance Optimizations**
   - Memoization for expensive computations
   - Virtual scrolling for large task lists
   - Debounced API calls
   - Optimistic UI updates with rollback

4. **Enhanced UX**
   - Drag-and-drop for task ordering
   - Keyboard shortcuts
   - Undo/redo functionality
   - Task search and sorting
   - Bulk operations

5. **Accessibility**
   - ARIA labels and roles
   - Keyboard navigation
   - Screen reader support
   - Focus management

6. **Advanced Features**
   - Task due dates and priorities
   - Subtasks
   - Task templates
   - Dependency visualization (graph view)
   - Export/import functionality
   - Dark/light theme toggle

7. **Code Quality**
   - ESLint configuration with stricter rules
   - Prettier for consistent formatting
   - Husky for pre-commit hooks
   - CI/CD pipeline

## 🧪 Testing the Application

### Manual Test Scenarios

1. **Basic Task Creation**
   - Create a task without dependencies
   - Edit task title and description
   - Change task states: todo → in_progress → done

2. **Dependency Management**
   - Create Task A and Task B
   - Make Task B depend on Task A
   - Verify Task B is blocked
   - Complete Task A
   - Verify Task B automatically becomes 'todo'

3. **Propagation**
   - Create chain: Task A ← Task B ← Task C
   - Complete all tasks
   - Change Task A from 'done' to 'todo'
   - Verify both B and C become 'blocked'

4. **Cycle Detection**
   - Create Task A ← Task B
   - Try to make Task A depend on Task B
   - Verify cycle detection prevents this

5. **Filtering**
   - Create tasks in different states
   - Test each filter option
   - Verify correct tasks display

## 📝 Notes

- The application uses Vite for fast development and optimized builds
- All TypeScript types are strictly enforced
- CSS follows BEM-like naming conventions for maintainability
- The app is responsive and works on mobile devices

## 🤝 Submission

- **Repository**: [GitHub/GitLab/Bitbucket URL]
- **Live Demo**: (if deployed)
- **Contact**: [Your email/contact information]

---

Built with ❤️ using React, TypeScript, and Vite
