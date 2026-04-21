import type { Communication } from '@/types/communication';
import type { FeedbackItem } from '@/types/feedback';
import type { AppSettings } from '@/types/settings';
import type { Task } from '@/types/task';
import { LS_COMMUNICATIONS, LS_FEEDBACK, LS_SETTINGS, LS_TASKS } from '@/utils/localStorageKeys';

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadFeedbackList(): FeedbackItem[] {
  return loadJson<FeedbackItem[]>(LS_FEEDBACK, []);
}

export function loadTasks(): Task[] {
  return loadJson<Task[]>(LS_TASKS, []);
}

export function loadCommunications(): Communication[] {
  return loadJson<Communication[]>(LS_COMMUNICATIONS, []);
}

export function loadSettings(fallback: AppSettings): AppSettings {
  return loadJson<AppSettings>(LS_SETTINGS, fallback);
}
