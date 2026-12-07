import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCheck, Menu, RotateCcw, Search, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TaskComposer } from './components/TaskComposer';
import { TaskRow } from './components/TaskRow';
import { useTodos } from './hooks/useTodos';
import { ActiveNavigation, TaskStatusFilter } from './types/todo';
import { formatTodayHeading, getLocalDateKey } from './utils/dates';

export default function App() {
  const {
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
  } = useTodos();

  const [activeNav, setActiveNav] = useState<ActiveNavigation>({
    kind: 'smart',
    view: 'all',
  });
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const composerInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        composerInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const todayKey = getLocalDateKey();

  const viewTitle = useMemo(() => {
    if (activeNav.kind === 'list') {
      return lists.find((l) => l.id === activeNav.listId)?.name ?? 'List';
    }
    switch (activeNav.view) {
      case 'today':
        return 'Today';
      case 'upcoming':
        return 'Upcoming';
      case 'completed':
        return 'Completed';
      case 'all':
      default:
        return 'All Tasks';
    }
  }, [activeNav, lists]);

  const scopedTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (activeNav.kind === 'list') {
        return task.listId === activeNav.listId;
      }
      switch (activeNav.view) {
        case 'today':
          return task.dueDate !== null && task.dueDate <= todayKey;
        case 'upcoming':
          return task.dueDate !== null && task.dueDate > todayKey;
        case 'completed':
          return task.completed;
        case 'all':
        default:
          return true;
      }
    });
  }, [tasks, activeNav, todayKey]);

  const scopedCounts = useMemo(() => {
    const remaining = scopedTasks.filter((t) => !t.completed).length;
    const completed = scopedTasks.filter((t) => t.completed).length;
    return { remaining, completed, total: scopedTasks.length };
  }, [scopedTasks]);

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = scopedTasks.filter((task) => {
      if (activeNav.kind !== 'smart' || activeNav.view !== 'completed') {
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;
      }

      if (query) {
        const listName =
          lists.find((l) => l.id === task.listId)?.name.toLowerCase() ?? '';
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesNotes = task.notes?.toLowerCase().includes(query) ?? false;
        const matchesList = listName.includes(query);
        if (!matchesTitle && !matchesNotes && !matchesList) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (!a.completed && !b.completed) {
        if (a.priority !== b.priority) {
          return a.priority === 'high' ? -1 : 1;
        }
        if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
      }
      return b.createdAt - a.createdAt;
    });
  }, [scopedTasks, activeNav, statusFilter, searchQuery, lists]);

  const isCompletedView =
    activeNav.kind === 'smart' && activeNav.view === 'completed';
  const hasActiveFilters =
    searchQuery.trim().length > 0 || (!isCompletedView && statusFilter !== 'all');

  const handleClearCompletedInView = () => {
    const ids = new Set(scopedTasks.filter((t) => t.completed).map((t) => t.id));
    clearCompleted(ids);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          setStatusFilter('all');
        }}
        tasks={tasks}
        lists={lists}
        onAddList={addList}
        onDeleteList={deleteList}
        theme={theme}
        onToggleTheme={toggleTheme}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-4 py-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-base font-semibold truncate">
              {viewTitle}
            </span>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
            {scopedCounts.remaining} left
          </span>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
                {viewTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                {activeNav.kind === 'smart' && activeNav.view === 'today' && (
                  <>
                    <span>{formatTodayHeading()}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="font-mono text-xs tabular-nums">
                  {scopedCounts.remaining} remaining
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs tabular-nums">
                  {scopedCounts.completed} completed
                </span>
              </div>
            </div>

            {scopedCounts.completed > 0 && (
              <button
                type="button"
                onClick={handleClearCompletedInView}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/60 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCheck className="h-4 w-4" />
                <span>Clear completed</span>
              </button>
            )}
          </div>

          {!isCompletedView && (
            <TaskComposer
              inputRef={composerInputRef}
              lists={lists}
              activeNav={activeNav}
              onAddTask={addTask}
            />
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks... (press /)"
                aria-label="Search tasks"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-9 py-2 min-h-[40px] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {!isCompletedView && (
              <div
                role="tablist"
                aria-label="Filter tasks by status"
                className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 self-start sm:self-auto"
              >
                {(['all', 'active', 'completed'] as TaskStatusFilter[]).map(
                  (filterValue) => {
                    const active = statusFilter === filterValue;
                    const label =
                      filterValue === 'all'
                        ? 'All'
                        : filterValue === 'active'
                          ? 'Active'
                          : 'Completed';
                    return (
                      <button
                        key={filterValue}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStatusFilter(filterValue)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  }
                )}
              </div>
            )}
          </div>

          <section
            aria-label="Task list"
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
          >
            {visibleTasks.length > 0 ? (
              <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {visibleTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    lists={lists}
                    onToggle={toggleTask}
                    onUpdate={updateTask}
                    onDelete={deleteTask}
                  />
                ))}
              </div>
            ) : hasActiveFilters ? (
              <div className="px-6 py-14 text-center space-y-3">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  No tasks match your current filter
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try clearing your search text or switching back to all tasks.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="px-6 py-14 text-center space-y-3">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {isCompletedView
                    ? 'No completed tasks yet'
                    : `No tasks in ${viewTitle}`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  {isCompletedView
                    ? 'Tasks you check off will appear here for reference.'
                    : 'Add your next to-do above or press N anytime to start typing.'}
                </p>
                {!isCompletedView && (
                  <button
                    type="button"
                    onClick={() => composerInputRef.current?.focus()}
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                  >
                    Add first task
                  </button>
                )}
              </div>
            )}
          </section>
        </main>
      </div>

      {undoState && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 shadow-lg max-w-sm"
        >
          <span className="text-xs font-medium truncate">{undoState.message}</span>
          <button
            type="button"
            onClick={undoState.restore}
            className="inline-flex items-center gap-1 rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={dismissUndo}
            aria-label="Dismiss notification"
            className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-300 hover:text-white shrink-0"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
