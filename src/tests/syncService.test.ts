import { SyncService } from '../services/syncService';
import { TaskService } from '../services/taskService';

describe('SyncService', () => {
  let syncService: SyncService;
  let taskService: TaskService;

  beforeAll(async () => {
    syncService = new SyncService();
    taskService = new TaskService();
    
    await syncService.initialize();
    await taskService.initialize();
  });

  beforeEach(async () => {
    // Clear data before each test
    const db = await (syncService as any).db;
    await db.run('DELETE FROM sync_queue');
    await db.run('DELETE FROM tasks');
  });

  test('should add item to sync queue', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending' as const
    };

    const task = await taskService.createTask(taskData);
    await syncService.addToSyncQueue('create', task);
    
    const queueItems = await syncService.getSyncQueue();
    expect(queueItems).toHaveLength(1);
    expect(queueItems[0].operation).toBe('create');
    expect(queueItems[0].taskId).toBe(task.id);
  });

  test('should process sync queue', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending' as const
    };

    const task = await taskService.createTask(taskData);
    await syncService.addToSyncQueue('create', task);
    
    const result = await syncService.processSyncQueue();
    expect(result.processed).toBe(1);
    expect(result.errors).toBe(0);
    
    const queueItems = await syncService.getSyncQueue();
    expect(queueItems).toHaveLength(0);
  });

  test('should resolve conflicts by taking latest version', async () => {
    const clientTask = {
      id: 'test-id',
      title: 'Client Task',
      description: 'Client Description',
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date(Date.now() - 1000).toISOString(), // Older update
      version: 1
    };

    const serverTask = {
      id: 'test-id',
      title: 'Server Task',
      description: 'Server Description',
      status: 'completed' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(), // Newer update
      version: 2
    };

    const resolved = await syncService.resolveConflict(clientTask, serverTask);
    expect(resolved).toEqual(serverTask);
  });
});