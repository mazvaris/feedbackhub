import { useMemo } from 'react';
import { useFeedbackState } from '@/context/FeedbackContext';
import { computeAlerts } from '@/utils/alertEngine';

export function useAlerts() {
  const { feedback, tasks, settings, refreshTick } = useFeedbackState();
  /* eslint-disable react-hooks/exhaustive-deps -- refreshTick intentionally retriggers time-based alerts */
  return useMemo(() => computeAlerts(feedback, tasks, settings), [
    feedback,
    tasks,
    settings,
    refreshTick,
  ]);
  /* eslint-enable react-hooks/exhaustive-deps */
}
