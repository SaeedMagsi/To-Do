export type TaskPriority = 'normal' | 'high';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type SmartView = 'all' | 'today' | 'upcoming' | 'completed';

export interface TaskList {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  priority: TaskPriority;
  dueDate: string | null; // YYYY-MM-DD in local time
  listId: string;
  createdAt: number;
  completedAt: number | null;
}

export type ActiveNavigation =
  | { kind: 'smart'; view: SmartView }
  | { kind: 'list'; listId: string };
