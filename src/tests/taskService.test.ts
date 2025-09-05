import { TaskService } from '../services/taskService';

describe('TaskService', () => {
  let taskService: TaskService;

  beforeAll(async () => {
    taskService = new TaskService();
    await taskService.initialize();
  });

  beforeEach(async () => {
    // Clear tasks before each test
    const db = await (taskService as any).db;
    await db.run('DELETE FROM tasks');
  });

  test('should create a task', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending' as const
    };

    const task = await taskService.createTask(taskData);
    
    expect(task).toHaveProperty('id');
    expect(task.title).toBe(taskData.title);
    expect(task.description).toBe(taskData.description);
    expect(task.status).toBe(taskData.status);
    expect(task.version).toBe(1);
  });

  test('should get a task by id', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending' as const
    };

    const createdTask = await taskService.createTask(taskData);
    const retrievedTask = await taskService.getTask(createdTask.id);
    
    expect(retrievedTask).toEqual(createdTask);
  });

  test('should update a task', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending' as const
    };

    const createdTask = await taskService.createTask(taskData);
    const updatedTask = await taskService.updateTask(createdTask.id, {
      title: 'Updated Task',
      status: 'completed' as const
    });
    
    expect(updatedTask?.title).toBe('Updated Task');
    expect(updatedTask?.status).toBe('completed');
    expect(updatedTask?.version).toBe(2);
  });

  test('should delete a task', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending' as const
    };

    const createdTask = await taskService.createTask(taskData);
    const deleted = await taskService.deleteTask(createdTask.id);
    
    expect(deleted).toBe(true);
    
    const retrievedTask = await taskService.getTask(createdTask.id);
    expect(retrievedTask).toBeUndefined();
  });

  test('should list all tasks', async () => {
    const taskData1 = {
      title: 'Test Task 1',
      description: 'Test Description 1',
      status: 'pending' as const
    };

    const taskData2 = {
      title: 'Test Task 2',
      description: 'Test Description 2',
      status: 'completed' as const
    };

    await taskService.createTask(taskData1);
    await taskService.createTask(taskData2);
    
    const tasks = await taskService.listTasks();
    expect(tasks).toHaveLength(2);
  });
});