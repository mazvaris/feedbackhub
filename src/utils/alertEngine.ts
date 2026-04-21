import type { FeedbackItem } from '@/types/feedback';
import type { AppSettings } from '@/types/settings';
import type { Task } from '@/types/task';
import { workingDaysBetween } from '@/utils/workingDays';

export type AlertSeverity = 'red' | 'amber';

export interface AppAlert {
  id: string;
  severity: AlertSeverity;
  message: string;
  feedbackId?: string;
}

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0] ?? '';
}

function inDaysIso(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0] ?? '';
}

export function computeAlerts(
  feedback: FeedbackItem[],
  tasks: Task[],
  settings: AppSettings,
): AppAlert[] {
  const today = new Date().toISOString().split('T')[0] ?? '';
  const tom = tomorrowIso();
  const in5 = inDaysIso(5);
  const alerts: AppAlert[] = [];

  const hasSafeguardingTask = (fid: string) =>
    tasks.some(
      t =>
        t.feedbackId === fid &&
        (t.taskType?.toLowerCase().includes('safeguard') || t.title.toLowerCase().includes('safeguard')),
    );

  for (const f of feedback) {
    const fid = f.id;

    if (f.type === 'complaint') {
      const ackDue = f.dates.acknowledgementDue;
      const ackSent = f.dates.acknowledgementSent;
      const respDue = f.dates.responseDue;
      const respSent = f.dates.responseSent;

      if (ackDue && !ackSent && ackDue < today) {
        alerts.push({
          id: `ack-over-${fid}`,
          severity: 'red',
          message: `Acknowledgement overdue — ${fid}`,
          feedbackId: fid,
        });
      }
      if (ackDue && !ackSent && ackDue === tom) {
        alerts.push({
          id: `ack-tom-${fid}`,
          severity: 'amber',
          message: `Acknowledgement due tomorrow — ${fid}`,
          feedbackId: fid,
        });
      }
      if (respDue && !respSent && respDue < today) {
        alerts.push({
          id: `resp-over-${fid}`,
          severity: 'red',
          message: `Response overdue — ${fid}`,
          feedbackId: fid,
        });
      }
      if (respDue && !respSent && respDue <= in5 && respDue >= today) {
        alerts.push({
          id: `resp-5d-${fid}`,
          severity: 'amber',
          message: `Response due within 5 days — ${fid}`,
          feedbackId: fid,
        });
      }

      if (f.stage === 'Investigating' && f.auditTrail.length > 0) {
        const last = [...f.auditTrail].sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
        if (last) {
          const lastDay = last.timestamp.split('T')[0] ?? '';
          if (lastDay && workingDaysBetween(lastDay, today) >= 5) {
            alerts.push({
              id: `idle-inv-${fid}`,
              severity: 'amber',
              message: `No audit activity in 5+ working days (Investigating) — ${fid}`,
              feedbackId: fid,
            });
          }
        }
      }

      if (f.flags.safeguarding && !hasSafeguardingTask(fid)) {
        alerts.push({
          id: `saf-task-${fid}`,
          severity: 'red',
          message: `Safeguarding flagged — no safeguarding task — ${fid}`,
          feedbackId: fid,
        });
      }

      if (
        f.flags.managerComplaint &&
        f.owner &&
        settings.registeredManager &&
        f.owner.trim().toLowerCase() === settings.registeredManager.trim().toLowerCase()
      ) {
        alerts.push({
          id: `mgr-comp-${fid}`,
          severity: 'red',
          message: `Manager complaint still assigned to registered manager — reassign ${fid}`,
          feedbackId: fid,
        });
      }

      if (f.stage === 'Response Drafted' && f.responseDraftedAt) {
        const draftedDay = f.responseDraftedAt.split('T')[0] ?? '';
        if (draftedDay && workingDaysBetween(draftedDay, today) > 3) {
          alerts.push({
            id: `draft-wait-${fid}`,
            severity: 'amber',
            message: `Response drafted awaiting approval > 3 working days — ${fid}`,
            feedbackId: fid,
          });
        }
      }
    }

    if (f.type === 'compliment' && f.stage === 'New') {
      const rec = f.dateReceived;
      if (rec && workingDaysBetween(rec, today) > 5) {
        alerts.push({
          id: `comp-stale-${fid}`,
          severity: 'amber',
          message: `Compliment not reviewed (>5 working days) — ${fid}`,
          feedbackId: fid,
        });
      }
    }

    if (f.type === 'suggestion' && f.stage === 'Under Review') {
      const rec = f.dateReceived;
      if (rec && workingDaysBetween(rec, today) > 10) {
        alerts.push({
          id: `sug-review-${fid}`,
          severity: 'amber',
          message: `Suggestion under review >10 working days — ${fid}`,
          feedbackId: fid,
        });
      }
    }

    if (
      f.type === 'suggestion' &&
      f.suggestion.decision === 'accept' &&
      (!f.suggestion.implementationAction || f.suggestion.implementationAction.trim() === '')
    ) {
      alerts.push({
        id: `sug-owner-${fid}`,
        severity: 'amber',
        message: `Accepted suggestion missing implementation actions — ${fid}`,
        feedbackId: fid,
      });
    }
  }

  const uniq = new Map<string, AppAlert>();
  for (const a of alerts) uniq.set(a.id, a);
  return [...uniq.values()].sort((x, y) => (x.severity === y.severity ? x.message.localeCompare(y.message) : x.severity === 'red' ? -1 : 1));
}

/** Unapproved response: stage Response Drafted without approval recorded */
export function isAwaitingApproval(f: FeedbackItem): boolean {
  if (f.type !== 'complaint') return false;
  return f.stage === 'Response Drafted' && !f.complaint.managerApproval?.trim();
}

export function isComplaintOverdue(f: FeedbackItem, today: string): boolean {
  if (f.type !== 'complaint') return false;
  if (f.dates.acknowledgementDue && !f.dates.acknowledgementSent && f.dates.acknowledgementDue < today)
    return true;
  if (f.dates.responseDue && !f.dates.responseSent && f.dates.responseDue < today) return true;
  return false;
}

export function ragForDueDate(dueIso: string | undefined, done: boolean, today: string): 'red' | 'amber' | 'green' {
  if (!dueIso || done) return 'green';
  if (dueIso < today) return 'red';
  const d0 = new Date(today + 'T12:00:00');
  const d1 = new Date(dueIso + 'T12:00:00');
  const diff = (d1.getTime() - d0.getTime()) / (24 * 60 * 60 * 1000);
  if (diff <= 2) return 'amber';
  return 'green';
}
