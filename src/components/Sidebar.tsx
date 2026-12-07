import { useState, FormEvent } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Folder,
  Inbox,
  Layers,
  Moon,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { ActiveNavigation, SmartView, Task, TaskList } from '../types/todo';
import { getLocalDateKey } from '../utils/dates';

interface SidebarProps {
  activeNav: ActiveNavigation;
  onSelectNav: (nav: ActiveNavigation) => void;
  tasks: Task[];
  lists: TaskList[];
  onAddList: (name: string) => string | null;
  onDeleteList: (listId: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeNav,
  onSelectNav,
  tasks,
  lists,
  onAddList,
  onDeleteList,
  theme,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');

  const todayKey = getLocalDateKey();

  const smartCounts: Record<SmartView, number> = {
    all: tasks.filter((t) => !t.completed).length,
    today: tasks.filter((t) => !t.completed && t.dueDate !== null && t.dueDate <= todayKey).length,
    upcoming: tasks.filter((t) => !t.completed && t.dueDate !== null && t.dueDate > todayKey).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  const smartItems: Array<{
    view: SmartView;
    label: string;
    icon: typeof Layers;
  }> = [
    { view: 'all', label: 'All Tasks', icon: Layers },
    { view: 'today', label: 'Today', icon: Calendar },
    { view: 'upcoming', label: 'Upcoming', icon: CalendarClock },
    { view: 'completed', label: 'Completed', icon: CheckCircle2 },
  ];

  const handleCreateList = (e: FormEvent) => {
    e.preventDefault();
    const createdId = onAddList(newListName);
    if (createdId) {
      setNewListName('');
      setIsAddingList(false);
      onSelectNav({ kind: 'list', listId: createdId });
      onCloseMobile();
    }
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 px-4 py-5">
      <div className="space-y-7">
        <div className="flex items-center justify-between px-2">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
            Daylist
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Views" className="space-y-1">
          {smartItems.map(({ view, label, icon: Icon }) => {
            const isActive = activeNav.kind === 'smart' && activeNav.view === view;
            const count = smartCounts[view];
            return (
              <button
                key={view}
                type="button"
                onClick={() => {
                  onSelectNav({ kind: 'smart', view });
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 min-h-[40px] rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs border border-slate-200/80 dark:border-slate-700/80'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span className="truncate whitespace-nowrap">{label}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between px-3">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Lists
            </h2>
            <button
              type="button"
              onClick={() => setIsAddingList((prev) => !prev)}
              aria-label="New list"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {isAddingList && (
            <form onSubmit={handleCreateList} className="px-1 pb-1">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name..."
                  autoFocus
                  maxLength={32}
                  className="w-full min-w-0 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newListName.trim()}
                  className="shrink-0 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          <div className="space-y-1">
            {lists.map((list) => {
              const isActive = activeNav.kind === 'list' && activeNav.listId === list.id;
              const openCount = tasks.filter(
                (t) => !t.completed && t.listId === list.id
              ).length;
              const Icon = list.id === 'inbox' ? Inbox : Folder;

              return (
                <div
                  key={list.id}
                  className={`group flex items-center justify-between rounded-lg transition-colors duration-150 ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 shadow-xs border border-slate-200/80 dark:border-slate-700/80'
                      : 'hover:bg-slate-200/50 dark:hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectNav({ kind: 'list', listId: list.id });
                      onCloseMobile();
                    }}
                    className={`flex-1 flex items-center justify-between gap-2 px-3 py-2 min-h-[40px] text-sm font-medium text-left min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-lg ${
                      isActive
                        ? 'text-slate-900 dark:text-slate-50'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                      <span className="truncate">{list.name}</span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                      {openCount}
                    </span>
                  </button>
                  {list.id !== 'inbox' && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteList(list.id);
                        if (isActive) {
                          onSelectNav({ kind: 'smart', view: 'all' });
                        }
                      }}
                      aria-label={`Delete ${list.name} list`}
                      className="mr-1.5 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-red-600 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 transition-opacity"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2 min-h-[40px] rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span className="flex items-center gap-2.5">
            {theme === 'light' ? (
              <Moon className="h-4 w-4 text-slate-500" />
            ) : (
              <Sun className="h-4 w-4 text-slate-400" />
            )}
            <span className="whitespace-nowrap">
              {theme === 'light' ? 'Dark appearance' : 'Light appearance'}
            </span>
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
