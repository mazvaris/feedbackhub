import type { FeedbackItem } from '@/types/feedback';

function escapeCsv(s: string): string {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function feedbackToCsvRows(items: FeedbackItem[]): string {
  const headers = [
    'id',
    'type',
    'stage',
    'title',
    'complainantName',
    'clientName',
    'owner',
    'severity',
    'ackDue',
    'responseDue',
    'dateReceived',
    'safeguarding',
    'dutyOfCandour',
  ];
  const lines = [headers.join(',')];
  for (const f of items) {
    lines.push(
      [
        f.id,
        f.type,
        f.stage,
        f.title,
        f.complainantName,
        f.clientName,
        f.owner,
        f.severity,
        f.dates.acknowledgementDue,
        f.dates.responseDue,
        f.dateReceived,
        f.flags.safeguarding ? 'Y' : 'N',
        f.flags.dutyOfCandour ? 'Y' : 'N',
      ]
        .map(v => escapeCsv(String(v ?? '')))
        .join(','),
    );
  }
  return lines.join('\n');
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
