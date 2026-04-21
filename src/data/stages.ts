import type { FeedbackType } from '@/types/feedback';

export const COMPLAINT_STAGES = [
  'New',
  'Triage',
  'Acknowledged',
  'Investigating',
  'Response Drafted',
  'Response Sent',
  'Resolved Pending Confirmation',
  'Appeal',
  'External Escalation',
  'Closed',
] as const;

export const COMPLIMENT_STAGES = ['New', 'Reviewed', 'Shared', 'Closed'] as const;

export const SUGGESTION_STAGES = ['New', 'Under Review', 'Decision Made', 'Implementing', 'Closed'] as const;

export function stagesForType(type: FeedbackType): readonly string[] {
  if (type === 'complaint') return COMPLAINT_STAGES;
  if (type === 'compliment') return COMPLIMENT_STAGES;
  return SUGGESTION_STAGES;
}

export function getNextStage(type: FeedbackType, current: string): string | null {
  const list = [...stagesForType(type)];
  const i = list.indexOf(current);
  if (i < 0 || i >= list.length - 1) return null;
  return list[i + 1] ?? null;
}

export function getPrevStage(type: FeedbackType, current: string): string | null {
  const list = [...stagesForType(type)];
  const i = list.indexOf(current);
  if (i <= 0) return null;
  return list[i - 1] ?? null;
}
