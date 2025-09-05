import { initDatabase, getDatabase } from '../db';
import { Task } from '../models/Task';

export class TaskService {
  private db!: Awaited<ReturnType<typeof initDatabase>>;

  async initialize(): Promise<void> {
    this.db = await initDatabase();
    await this.createTable();
  }

  private async createTable(): Promise<void> {
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT CHECK(status IN ('pending', 'completed')) NOT NULL DEFAULT 'pending',
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        version INTEGER NOT NULL DEFAULT 1,
        isDeleted INTEGER DEFAULT 0
      )
    `);
  }

  async createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'version'>): Promise<Task> {
    const id = Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();
    
    const newTask: Task = {
      ...task,
      id,
      createdAt: now,
      updatedAt: now,
      version: 1
    };

    await this.db.run(
      `INSERT INTO tasks (id, title, description, status, createdAt, updatedAt, version) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [newTask.id, newTask.title, newTask.description, newTask.status, newTask.createdAt, newTask.updatedAt, newTask.version]
    );

    return newTask;
  }

  async getTask(id: string): Promise<Task | undefined> {
    return await this.db.get<Task>('SELECT * FROM tasks WHERE id = ? AND isDeleted = 0', [id]);
  }

  async updateTask(id: string, updates: Partial<Omit<Task, 'id' | 'createdAt' | 'version'>>): Promise<Task | undefined> {
    const existing = await this.getTask(id);
    if (!existing) return undefined;

    const updatedTask: Task = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
      version: existing.version + 1
    };

    await this.db.run(
      `UPDATE tasks SET title = ?, description = ?, status = ?, updatedAt = ?, version = ? 
       WHERE id = ?`,
      [updatedTask.title, updatedTask.description, updatedTask.status, updatedTask.updatedAt, updatedTask.version, id]
    );

    return updatedTask;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await this.db.run('UPDATE tasks SET isDeleted = 1 WHERE id = ?', [id]);
    return true;
  }

  async listTasks(): Promise<Task[]> {
    return await this.db.all('SELECT * FROM tasks WHERE isDeleted = 0 ORDER BY createdAt DESC');
  }

  async getTasksByIds(ids: string[]): Promise<Task[]> {
    if (ids.length === 0) return [];
    const placeholders = ids.map(() => '?').join(',');
    return await this.db.all(
      `SELECT * FROM tasks WHERE id IN (${placeholders}) AND isDeleted = 0`,
      ids
    );
  }
}