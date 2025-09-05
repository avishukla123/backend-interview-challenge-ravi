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

export interface ApiResponse<T> {
  data?: T;
  error?: {
    message: string;
    code: string;
  };
  metadata?: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface SyncRequest {
  tasks: Task[];
  lastSync: number;
}

export interface SyncResponse {
  conflicts: Task[];
  updatedTasks: Task[];
  deletedTaskIds: string[];
  currentServerTime: number;
}