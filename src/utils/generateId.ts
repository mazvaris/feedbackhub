export function nextFeedbackId(existing: { id: string }[]): string {
  const nums = existing
    .map(f => {
      const m = /^FB-(\d+)$/.exec(f.id);
      return m ? parseInt(m[1] ?? '0', 10) : 0;
    })
    .filter(n => !isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `FB-${String(next).padStart(4, '0')}`;
}

export function nextTaskId(existing: { id: string }[]): string {
  const nums = existing
    .map(t => {
      const m = /^T-(\d+)$/.exec(t.id);
      return m ? parseInt(m[1] ?? '0', 10) : 0;
    })
    .filter(n => !isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `T-${String(next).padStart(4, '0')}`;
}

export function nextCommunicationId(existing: { id: string }[]): string {
  const nums = existing
    .map(c => {
      const m = /^C-(\d+)$/.exec(c.id);
      return m ? parseInt(m[1] ?? '0', 10) : 0;
    })
    .filter(n => !isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `C-${String(next).padStart(4, '0')}`;
}
