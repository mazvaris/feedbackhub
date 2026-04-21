export type TaskStatus = 'pending' | 'in-progress' | 'done' | 'overdue';

export interface Task {
  id: string;
  feedbackId: string;
  title: string;
  description: string;
  owner: string;
  dueDate: string;
  status: TaskStatus;
  createdAt: string;
  completedAt: string;
  taskType?: string;
  priority?: string;
}
