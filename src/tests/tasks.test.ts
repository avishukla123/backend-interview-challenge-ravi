import request from 'supertest';
import express from 'express';
import tasksRouter from '../routes/tasks';
// Update the import path if the file is named 'task.service.ts' or located elsewhere
import { TaskService } from '../services/taskService';
// OR, if the file is named 'task.service.ts':
// import { TaskService } from '../services/task.service';
// OR, if the file is in the same folder as 'services':
// import { TaskService } from '../services/taskService';
// Make sure the file exists at the specified path.
import { SyncService } from '../services/syncService';

// Mock the services
jest.mock('../src/services/taskService');
jest.mock('../src/services/syncService');

const app = express();
app.use(express.json());
app.use('/tasks', tasksRouter);

describe('Tasks API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /tasks should return all tasks', async () => {
    const mockTasks = [
      {
        id: '1',
        title: 'Test Task',
        description: 'Test Description',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1
      }
    ];

    (TaskService.prototype.listTasks as jest.Mock).mockResolvedValue(mockTasks);

    const response = await request(app).get('/tasks');
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockTasks);
  });

  test('POST /tasks should create a new task', async () => {
    const newTask = {
      title: 'New Task',
      description: 'New Description',
      status: 'pending'
    };

    const createdTask = {
      ...newTask,
      id: '123',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1
    };

    (TaskService.prototype.createTask as jest.Mock).mockResolvedValue(createdTask);
    (SyncService.prototype.addToSyncQueue as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app).post('/tasks').send(newTask);
    
    expect(response.status).toBe(201);
    expect(response.body).toEqual(createdTask);
    expect(SyncService.prototype.addToSyncQueue).toHaveBeenCalledWith('create', createdTask);
  });

  test('GET /tasks/:id should return a task', async () => {
    const task = {
      id: '123',
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1
    };

    (TaskService.prototype.getTask as jest.Mock).mockResolvedValue(task);

    const response = await request(app).get('/tasks/123');
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual(task);
  });

  test('GET /tasks/:id should return 404 if task not found', async () => {
    (TaskService.prototype.getTask as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app).get('/tasks/999');
    
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: 'Task not found' });
  });

  test('PUT /tasks/:id should update a task', async () => {
    const updatedTask = {
      id: '123',
      title: 'Updated Task',
      description: 'Updated Description',
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 2
    };

    (TaskService.prototype.updateTask as jest.Mock).mockResolvedValue(updatedTask);
    (SyncService.prototype.addToSyncQueue as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app).put('/tasks/123').send({
      title: 'Updated Task',
      status: 'completed'
    });
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual(updatedTask);
    expect(SyncService.prototype.addToSyncQueue).toHaveBeenCalledWith('update', updatedTask);
  });

  test('DELETE /tasks/:id should delete a task', async () => {
    const task = {
      id: '123',
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1
    };

    (TaskService.prototype.getTask as jest.Mock).mockResolvedValue(task);
    (TaskService.prototype.deleteTask as jest.Mock).mockResolvedValue(true);
    (SyncService.prototype.addToSyncQueue as jest.Mock).mockResolvedValue(undefined);

    const response = await request(app).delete('/tasks/123');
    
    expect(response.status).toBe(204);
    expect(SyncService.prototype.addToSyncQueue).toHaveBeenCalledWith('delete', task);
  });
});