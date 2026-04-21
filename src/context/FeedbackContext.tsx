import type { ReactNode } from 'react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import { buildSeedFeedback } from '@/data/seedData';
import { getNextStage } from '@/data/stages';
import type { AuditTrailEntry } from '@/types/feedback';
import type { FeedbackItem, FeedbackType } from '@/types/feedback';
import type { AppSettings } from '@/types/settings';
import { defaultSettings } from '@/types/settings';
import type { Communication } from '@/types/communication';
import type { Task } from '@/types/task';
import { LS_COMMUNICATIONS, LS_FEEDBACK, LS_SETTINGS, LS_TASKS } from '@/utils/localStorageKeys';
import { nextFeedbackId } from '@/utils/generateId';
import {
  loadCommunications,
  loadFeedbackList,
  loadSettings,
  loadTasks,
  saveJson,
} from '@/utils/storage';

export interface AppState {
  feedback: FeedbackItem[];
  tasks: Task[];
  communications: Communication[];
  settings: AppSettings;
}

type Action =
  | { type: 'ADD_FEEDBACK'; payload: FeedbackItem }
  | { type: 'UPDATE_FEEDBACK'; id: string; updater: (f: FeedbackItem) => FeedbackItem }
  | { type: 'ADVANCE_STAGE'; id: string }
  | { type: 'SET_STAGE'; id: string; stage: string }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; id: string; updater: (t: Task) => Task }
  | { type: 'ADD_COMMUNICATION'; payload: Communication }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> }
  | { type: 'ADD_AUDIT'; id: string; entry: Omit<AuditTrailEntry, 'timestamp'> & { timestamp?: string } }
  | { type: 'SEED_DEMO' }
  | { type: 'REPLACE_ALL'; payload: AppState };

function initState(): AppState {
  return {
    feedback: loadFeedbackList(),
    tasks: loadTasks(),
    communications: loadCommunications(),
    settings: loadSettings(defaultSettings),
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_FEEDBACK':
      return { ...state, feedback: [...state.feedback, action.payload] };
    case 'UPDATE_FEEDBACK':
      return {
        ...state,
        feedback: state.feedback.map(f => (f.id === action.id ? action.updater(f) : f)),
      };
    case 'ADVANCE_STAGE': {
      const f = state.feedback.find(x => x.id === action.id);
      if (!f) return state;
      const next = getNextStage(f.type as FeedbackType, f.stage);
      if (!next) return state;
      const now = new Date().toISOString();
      return {
        ...state,
        feedback: state.feedback.map(x => {
          if (x.id !== action.id) return x;
          const patch: Partial<FeedbackItem> = {
            stage: next,
            updatedAt: now,
            auditTrail: [
              ...x.auditTrail,
              { timestamp: now, action: 'stage_changed', user: 'User', detail: `Stage → ${next}` },
            ],
          };
          if (next === 'Response Drafted') patch.responseDraftedAt = now;
          return { ...x, ...patch };
        }),
      };
    }
    case 'SET_STAGE': {
      const now = new Date().toISOString();
      return {
        ...state,
        feedback: state.feedback.map(f =>
          f.id === action.id
            ? {
                ...f,
                stage: action.stage,
                updatedAt: now,
                auditTrail: [
                  ...f.auditTrail,
                  {
                    timestamp: now,
                    action: 'stage_set',
                    user: 'User',
                    detail: `Stage set to ${action.stage}`,
                  },
                ],
              }
            : f,
        ),
      };
    }
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => (t.id === action.id ? action.updater(t) : t)),
      };
    case 'ADD_COMMUNICATION':
      return { ...state, communications: [...state.communications, action.payload] };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'ADD_AUDIT': {
      const ts = action.entry.timestamp ?? new Date().toISOString();
      const entry: AuditTrailEntry = {
        timestamp: ts,
        action: action.entry.action,
        user: action.entry.user,
        detail: action.entry.detail,
      };
      return {
        ...state,
        feedback: state.feedback.map(f =>
          f.id === action.id
            ? {
                ...f,
                auditTrail: [...f.auditTrail, entry],
                updatedAt: ts,
              }
            : f,
        ),
      };
    }
    case 'SEED_DEMO': {
      const seed = buildSeedFeedback();
      const merged = [...state.feedback];
      for (const s of seed) {
        if (!merged.some(f => f.id === s.id)) merged.push(s);
      }
      const seedTasks: Task[] = [
        {
          id: 'T-9001',
          feedbackId: 'FB-9001',
          title: 'Schedule family meeting',
          description: 'Book meeting re medication review',
          owner: 'Sam Taylor',
          dueDate: new Date().toISOString().split('T')[0] ?? '',
          status: 'in-progress',
          createdAt: new Date().toISOString(),
          completedAt: '',
          taskType: 'Family contact',
          priority: 'High',
        },
      ];
      const tasks = [...state.tasks];
      for (const t of seedTasks) {
        if (!tasks.some(x => x.id === t.id)) tasks.push(t);
      }
      return { ...state, feedback: merged, tasks };
    }
    case 'REPLACE_ALL':
      return action.payload;
    default:
      return state;
  }
}

interface FeedbackContextValue extends AppState {
  dispatch: React.Dispatch<Action>;
  refreshTick: number;
  addFeedbackFromIntake: (item: FeedbackItem) => void;
  /** Generate next id from current list */
  peekNextFeedbackId: () => string;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState);
  const [refreshTick, setRefreshTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setRefreshTick(t => t + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    saveJson(LS_FEEDBACK, state.feedback);
  }, [state.feedback]);

  useEffect(() => {
    saveJson(LS_TASKS, state.tasks);
  }, [state.tasks]);

  useEffect(() => {
    saveJson(LS_COMMUNICATIONS, state.communications);
  }, [state.communications]);

  useEffect(() => {
    saveJson(LS_SETTINGS, state.settings);
  }, [state.settings]);

  const peekNextFeedbackId = useCallback(() => nextFeedbackId(state.feedback), [state.feedback]);

  const addFeedbackFromIntake = useCallback(
    (item: FeedbackItem) => {
      dispatch({ type: 'ADD_FEEDBACK', payload: item });
    },
    [dispatch],
  );

  const value = useMemo(
    () => ({
      ...state,
      dispatch,
      refreshTick,
      addFeedbackFromIntake,
      peekNextFeedbackId,
    }),
    [state, dispatch, refreshTick, addFeedbackFromIntake, peekNextFeedbackId],
  );

  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedbackState(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedbackState must be used within FeedbackProvider');
  return ctx;
}
