import { FormEvent, useState } from 'react';
import { Check, Flag, Pencil, Trash2 } from 'lucide-react';
import { Task, TaskList, TaskPriority } from '../types/todo';
import { formatDueDateLabel } from '../utils/dates';

interface TaskRowProps {
  task: Task;
  lists: TaskList[];
  onToggle: (id: string) => void;
  onUpdate: (
    id: string,
    patch: Partial<Pick<Task, 'title' | 'notes' | 'dueDate' | 'priority' | 'listId'>>
  ) => void;
  onDelete: (id: string) => void;
}

export function TaskRow({
  task,
  lists,
  onToggle,
  onUpdate,
  onDelete,
}: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftNotes, setDraftNotes] = useState(task.notes ?? '');
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate ?? '');
  const [draftPriority, setDraftPriority] = useState<TaskPriority>(task.priority);
  const [draftListId, setDraftListId] = useState(task.listId);

  const listName =
    lists.find((l) => l.id === task.listId)?.name ?? 'Inbox';
  const dueInfo = formatDueDateLabel(task.dueDate);

  const startEditing = () => {
    setDraftTitle(task.title);
    setDraftNotes(task.notes ?? '');
    setDraftDueDate(task.dueDate ?? '');
    setDraftPriority(task.priority);
    setDraftListId(task.listId);
    setIsEditing(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    onUpdate(task.id, {
      title: draftTitle,
      notes: draftNotes,
      dueDate: draftDueDate || null,
      priority: draftPriority,
      listId: draftListId,
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSave}
        className="px-4 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
      >
        <div className="space-y-2">
          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            aria-label="Edit task title"
            autoFocus
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
          />
          <input
            type="text"
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            placeholder="Add notes..."
            aria-label="Edit task notes"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={draftDueDate}
              onChange={(e) => setDraftDueDate(e.target.value)}
              aria-label="Edit due date"
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none"
            />
            <select
              value={draftListId}
              onChange={(e) => setDraftListId(e.target.value)}
              aria-label="Edit list"
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none"
            >
              {lists.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                setDraftPriority((p) => (p === 'normal' ? 'high' : 'normal'))
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                draftPriority === 'high'
                  ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{draftPriority === 'high' ? 'High priority' : 'Normal'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!draftTitle.trim()}
              className="px-3.5 py-1.5 rounded-md bg-blue-600 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap"
            >
              Save
            </button>
          </div>
        </div>
      </form>
    );
  }

  const metadataParts: Array<{ text: string; tone?: 'overdue' | 'today' | 'high' }> = [
    { text: listName },
  ];

  if (dueInfo.label) {
    metadataParts.push({
      text: dueInfo.label,
      tone:
        !task.completed && dueInfo.state === 'overdue'
          ? 'overdue'
          : !task.completed && dueInfo.state === 'today'
            ? 'today'
            : undefined,
    });
  }

  if (task.priority === 'high' && !task.completed) {
    metadataParts.push({ text: 'High priority', tone: 'high' });
  }

  return (
    <div className="group flex items-start gap-1.5 px-2 py-2 sm:px-3 hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors duration-150">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        role="checkbox"
        aria-checked={task.completed}
        aria-label={
          task.completed
            ? `Mark "${task.title}" as incomplete`
            : `Mark "${task.title}" as complete`
        }
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
            task.completed
              ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 group-hover:border-blue-500'
          }`}
        >
          {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </span>
      </button>

      <div
        className="flex-1 min-w-0 py-2 cursor-pointer"
        onDoubleClick={startEditing}
      >
        <p
          className={`text-[15px] leading-snug break-words transition-colors duration-150 ${
            task.completed
              ? 'line-through text-slate-400 dark:text-slate-500'
              : 'text-slate-900 dark:text-slate-100 font-medium'
          }`}
        >
          {task.title}
        </p>

        {task.notes && (
          <p
            className={`mt-1 text-xs leading-relaxed break-words ${
              task.completed
                ? 'text-slate-400 dark:text-slate-600'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {task.notes}
          </p>
        )}

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          {metadataParts.map((part, idx) => (
            <span key={`${part.text}-${idx}`} className="inline-flex items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                  ·
                </span>
              )}
              <span
                className={
                  part.tone === 'overdue'
                    ? 'font-medium text-red-600 dark:text-red-400 font-mono tabular-nums'
                    : part.tone === 'today'
                      ? 'font-medium text-blue-600 dark:text-blue-400'
                      : part.tone === 'high'
                        ? 'font-medium text-amber-700 dark:text-amber-400'
                        : 'font-normal'
                }
              >
                {part.text}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-0.5 pt-1 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-150">
        <button
          type="button"
          onClick={startEditing}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
