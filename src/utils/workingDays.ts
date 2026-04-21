function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

export function addWorkingDays(isoDate: string, days: number): string {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T12:00:00');
  let added = 0;
  const target = Math.max(0, days);
  while (added < target) {
    d.setDate(d.getDate() + 1);
    if (!isWeekend(d)) added++;
  }
  return d.toISOString().split('T')[0] ?? '';
}

export function workingDaysBetween(startIso: string, endIso: string): number {
  if (!startIso || !endIso) return 0;
  const start = new Date(startIso + 'T12:00:00');
  const end = new Date(endIso + 'T12:00:00');
  if (end <= start) return 0;
  let n = 0;
  const cur = new Date(start);
  cur.setDate(cur.getDate() + 1);
  while (cur <= end) {
    if (!isWeekend(cur)) n++;
    cur.setDate(cur.getDate() + 1);
  }
  return n;
}

export function todayIso(): string {
  return new Date().toISOString().split('T')[0] ?? '';
}

/** Calendar days from received to today for "days open" */
export function calendarDaysOpen(dateReceivedIso: string): number {
  if (!dateReceivedIso) return 0;
  const a = new Date(dateReceivedIso + 'T12:00:00');
  const b = new Date();
  const ms = b.getTime() - a.getTime();
  return Math.max(0, Math.floor(ms / (24 * 60 * 60 * 1000)));
}
