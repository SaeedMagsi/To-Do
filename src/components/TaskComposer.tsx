import { FormEvent, RefObject, useEffect, useState } from 'react';
import { Calendar, Flag, Folder, Plus, X } from 'lucide-react';
import { ActiveNavigation, TaskList, TaskPriority } from '../types/todo';
import { addDaysToDateKey, getLocalDateKey } from '../utils/dates';

interface TaskComposerProps {
  inputRef: RefObject<HTMLInputElement | null>;
  lists: TaskList[];
  activeNav: ActiveNavigation;
  onAddTask: (input: {
    title: string;
    notes?: string;
    dueDate?: string | null;
    priority?: TaskPriority;
    listId?: string;
  }) => void;
}

export function TaskComposer({
  inputRef,
  lists,
  activeNav,
  onAddTask,
}: TaskComposerProps) {
  const defaultListId =
    activeNav.kind === 'list' ? activeNav.listId : lists[0]?.id || 'inbox';
  const defaultDueDate =
    activeNav.kind === 'smart' && activeNav.view === 'today'
      ? getLocalDateKey()
      : activeNav.kind === 'smart' && activeNav.view === 'upcoming'
        ? addDaysToDateKey(getLocalDateKey(), 1)
        : '';

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [dueDate, setDueDate] = useState<string>(defaultDueDate);
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [listId, setListId] = useState<string>(defaultListId);

  useEffect(() => {
    setListId(defaultListId);
  }, [defaultListId]);

  useEffect(() => {
    setDueDate(defaultDueDate);
  }, [defaultDueDate]);

  const today = getLocalDateKey();
  const tomorrow = addDaysToDateKey(today, 1);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title,
      notes: notes.trim() ? notes : undefined,
      dueDate: dueDate || null,
      priority,
      listId,
    });

    setTitle('');
    setNotes('');
    setShowNotes(false);
    setPriority('normal');
    setDueDate(defaultDueDate);
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs transition-colors"
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <Plus className="h-5 w-5 shrink-0 text-slate-400 dark:text-slate-500" />
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task..."
          aria-label="Task title"
          className="flex-1 min-w-0 bg-transparent text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="shrink-0 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 min-h-[40px] text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Add task
        </button>
      </div>

      {showNotes && (
        <div className="px-4 pb-2 pl-12">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes or details..."
            aria-label="Task notes"
            className="w-full bg-transparent text-sm text-slate-600 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/80 px-4 py-2.5 bg-slate-50/60 dark:bg-slate-900/60 rounded-b-xl">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
            <button
              type="button"
              onClick={() => setDueDate(dueDate === today ? '' : today)}
              className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                dueDate === today
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setDueDate(dueDate === tomorrow ? '' : tomorrow)}
              className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                dueDate === tomorrow
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
            >
              Tomorrow
            </button>
            <div className="flex items-center gap-1">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Pick due date"
                className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none"
              />
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate('')}
                  aria-label="Clear due date"
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <span className="text-slate-300 dark:text-slate-700 select-none" aria-hidden="true">
            |
          </span>

          <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <Folder className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
            <select
              value={listId}
              onChange={(e) => setListId(e.target.value)}
              aria-label="Select list"
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none"
            >
              {lists.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() =>
              setPriority((prev) => (prev === 'normal' ? 'high' : 'normal'))
            }
            aria-pressed={priority === 'high'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              priority === 'high'
                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            <span>{priority === 'high' ? 'High priority' : 'Priority'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowNotes((prev) => !prev)}
          className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 whitespace-nowrap"
        >
          {showNotes ? 'Hide notes' : '+ Add notes'}
        </button>
      </div>
    </form>
  );
}
