export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  createdAt: string;
  updatedAt: string;
  version: number;
  isDeleted?: boolean;
}

export interface SyncQueueItem {
  id: number;
  operation: 'create' | 'update' | 'delete';
  taskId: string;
  data: string;
  timestamp: number;
}