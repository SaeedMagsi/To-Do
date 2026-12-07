import { useCallback, useEffect, useState } from 'react';
import { Task, TaskList, TaskPriority } from '../types/todo';
import { addDaysToDateKey, getLocalDateKey } from '../utils/dates';

const TASKS_STORAGE_KEY = 'daylist.tasks.v1';
const LISTS_STORAGE_KEY = 'daylist.lists.v1';
const INITIALIZED_STORAGE_KEY = 'daylist.initialized.v1';
const THEME_STORAGE_KEY = 'daylist.theme.v1';

const DEFAULT_LISTS: TaskList[] = [
  { id: 'inbox', name: 'Inbox' },
  { id: 'personal', name: 'Personal' },
  { id: 'work', name: 'Work' },
];

function createStarterTasks(): Task[] {
  const today = getLocalDateKey();
  const tomorrow = addDaysToDateKey(today, 1);
  const now = Date.now();

  return [
    {
      id: 'starter-1',
      title: 'Review weekly priorities and clear inbox',
      notes: 'Keep focus on the top two deliverables for this afternoon.',
      completed: false,
      priority: 'high',
      dueDate: today,
      listId: 'work',
      createdAt: now - 3600_000 * 4,
      completedAt: null,
    },
    {
      id: 'starter-2',
      title: 'Pick up coffee beans and fresh bread',
      completed: false,
      priority: 'normal',
      dueDate: today,
      listId: 'personal',
      createdAt: now - 3600_000 * 3,
      completedAt: null,
    },
    {
      id: 'starter-3',
      title: 'Schedule dentist checkup for next week',
      completed: false,
      priority: 'normal',
      dueDate: tomorrow,
      listId: 'personal',
      createdAt: now - 3600_000 * 2,
      completedAt: null,
    },
    {
      id: 'starter-4',
      title: 'Send invoice for October consulting hours',
      completed: true,
      priority: 'normal',
      dueDate: today,
      listId: 'work',
      createdAt: now - 3600_000 * 6,
      completedAt: now - 1800_000,
    },
  ];
}

function readStoredTasks(): Task[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_STORAGE_KEY);
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!initialized) {
      const starter = createStarterTasks();
      localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(starter));
      return starter;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredLists(): TaskList[] {
  try {
    const raw = localStorage.getItem(LISTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LISTS_STORAGE_KEY, JSON.stringify(DEFAULT_LISTS));
      return DEFAULT_LISTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_LISTS;
  } catch {
    return DEFAULT_LISTS;
  }
}

function readInitialTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export interface UndoState {
  message: string;
  restore: () => void;
}

export function useTodos() {
  const [tasks, setTasks] = useState<Task[]>(() => readStoredTasks());
  const [lists, setLists] = useState<TaskList[]>(() => readStoredLists());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readInitialTheme());
  const [undoState, setUndoState] = useState<UndoState | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(LISTS_STORAGE_KEY, JSON.stringify(lists));
    } catch {
      // Ignore storage quota errors
    }
  }, [lists]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    if (!undoState) return;
    const timer = window.setTimeout(() => {
      setUndoState(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [undoState]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const addTask = useCallback(
    (input: {
      title: string;
      notes?: string;
      dueDate?: string | null;
      priority?: TaskPriority;
      listId?: string;
    }) => {
      const trimmed = input.title.trim();
      if (!trimmed) return;

      const newTask: Task = {
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: trimmed,
        notes: input.notes?.trim() || undefined,
        completed: false,
        priority: input.priority ?? 'normal',
        dueDate: input.dueDate ?? null,
        listId: input.listId || 'inbox',
        createdAt: Date.now(),
        completedAt: null,
      };

      setTasks((prev) => [newTask, ...prev]);
    },
    []
  );

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? Date.now() : null,
        };
      })
    );
  }, []);

  const updateTask = useCallback(
    (
      id: string,
      patch: Partial<Pick<Task, 'title' | 'notes' | 'dueDate' | 'priority' | 'listId'>>
    ) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          const nextTitle =
            patch.title !== undefined ? patch.title.trim() || task.title : task.title;
          return {
            ...task,
            ...patch,
            title: nextTitle,
            notes: patch.notes !== undefined ? patch.notes.trim() || undefined : task.notes,
          };
        })
      );
    },
    []
  );

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const targetIndex = prev.findIndex((t) => t.id === id);
      if (targetIndex === -1) return prev;
      const deletedTask = prev[targetIndex];

      setUndoState({
        message: `Deleted "${deletedTask.title}"`,
        restore: () => {
          setTasks((current) => {
            if (current.some((t) => t.id === deletedTask.id)) return current;
            const next = [...current];
            next.splice(Math.min(targetIndex, next.length), 0, deletedTask);
            return next;
          });
          setUndoState(null);
        },
      });

      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const clearCompleted = useCallback((scopedIds?: Set<string>) => {
    setTasks((prev) => {
      const removed = prev.filter(
        (t) => t.completed && (!scopedIds || scopedIds.has(t.id))
      );
      if (removed.length === 0) return prev;

      const snapshot = prev;
      setUndoState({
        message: `Cleared ${removed.length} completed ${
          removed.length === 1 ? 'task' : 'tasks'
        }`,
        restore: () => {
          setTasks(snapshot);
          setUndoState(null);
        },
      });

      return prev.filter(
        (t) => !(t.completed && (!scopedIds || scopedIds.has(t.id)))
      );
    });
  }, []);

  const addList = useCallback((name: string): string | null => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const id = `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()
      .toString(36)
      .slice(-4)}`;
    setLists((prev) => [...prev, { id, name: trimmed }]);
    return id;
  }, []);

  const deleteList = useCallback((listId: string) => {
    if (listId === 'inbox') return;
    setLists((prev) => prev.filter((l) => l.id !== listId));
    setTasks((prev) =>
      prev.map((task) =>
        task.listId === listId ? { ...task, listId: 'inbox' } : task
      )
    );
  }, []);

  const dismissUndo = useCallback(() => {
    setUndoState(null);
  }, []);

  return {
    tasks,
    lists,
    theme,
    undoState,
    toggleTheme,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    clearCompleted,
    addList,
    deleteList,
    dismissUndo,
  };
}
