import { initDatabase } from '../db';
import { Task, SyncQueueItem } from '../models/Task';

export class SyncService {
  private db!: Awaited<ReturnType<typeof initDatabase>>;

  async initialize(): Promise<void> {
    this.db = await initDatabase();
    await this.createSyncQueueTable();
  }

  private async createSyncQueueTable(): Promise<void> {
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS sync_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        operation TEXT NOT NULL,
        taskId TEXT NOT NULL,
        data TEXT NOT NULL,
        timestamp INTEGER NOT NULL
      )
    `);
  }

  async addToSyncQueue(operation: SyncQueueItem['operation'], task: Task): Promise<void> {
    await this.db.run(
      'INSERT INTO sync_queue (operation, taskId, data, timestamp) VALUES (?, ?, ?, ?)',
      [operation, task.id, JSON.stringify(task), Date.now()]
    );
  }

  async getSyncQueue(): Promise<SyncQueueItem[]> {
    return await this.db.all('SELECT * FROM sync_queue ORDER BY timestamp ASC');
  }

  async clearSyncQueue(): Promise<void> {
    await this.db.run('DELETE FROM sync_queue');
  }

  async processSyncQueue(): Promise<{ processed: number; errors: number }> {
    const items = await this.getSyncQueue();
    let processed = 0;
    let errors = 0;

    for (const item of items) {
      try {
        // In a real implementation, this would send the changes to a remote server
        // For this example, we'll just simulate the sync process
        console.log(`Processing sync operation: ${item.operation} for task ${item.taskId}`);
        
        // Remove the item from the queue after processing
        await this.db.run('DELETE FROM sync_queue WHERE id = ?', [item.id]);
        processed++;
      } catch (error) {
        console.error(`Error processing sync item ${item.id}:`, error);
        errors++;
      }
    }

    return { processed, errors };
  }

  async resolveConflict(clientTask: Task, serverTask: Task): Promise<Task> {
    // Simple conflict resolution: take the latest version
    const clientTime = new Date(clientTask.updatedAt).getTime();
    const serverTime = new Date(serverTask.updatedAt).getTime();
    
    return clientTime > serverTime ? clientTask : serverTask;
  }
}