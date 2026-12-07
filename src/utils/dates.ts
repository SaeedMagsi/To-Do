export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return getLocalDateKey(date);
}

export function formatDueDateLabel(dueDate: string | null): {
  label: string;
  state: 'overdue' | 'today' | 'upcoming' | 'none';
} {
  if (!dueDate) {
    return { label: '', state: 'none' };
  }

  const today = getLocalDateKey();
  const tomorrow = addDaysToDateKey(today, 1);

  if (dueDate < today) {
    const [y, m, d] = dueDate.split('-').map(Number);
    const parsed = new Date(y, m - 1, d);
    const formatted = parsed.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
    return { label: `Overdue · ${formatted}`, state: 'overdue' };
  }

  if (dueDate === today) {
    return { label: 'Today', state: 'today' };
  }

  if (dueDate === tomorrow) {
    return { label: 'Tomorrow', state: 'upcoming' };
  }

  const [y, m, d] = dueDate.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  const currentYear = new Date().getFullYear();
  const formatted = parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(y !== currentYear ? { year: 'numeric' } : {}),
  });

  return { label: formatted, state: 'upcoming' };
}

export function formatTodayHeading(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
