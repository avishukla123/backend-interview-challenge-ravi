import express from 'express';
import { TaskService } from '../services/taskService';
import { SyncService } from '../services/syncService';
import { validateTask } from '../middleware/validation';

const router = express.Router();
const taskService = new TaskService();
const syncService = new SyncService();

// Initialize services
Promise.all([taskService.initialize(), syncService.initialize()]).catch(console.error);

router.get('/', async (req, res) => {
  try {
    const tasks = await taskService.listTasks();
    res.json(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', validateTask, async (req, res) => {
  try {
    const { title, description, status } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const task = await taskService.createTask({
      title,
      description: description || '',
      status: status || 'pending'
    });
    
    await syncService.addToSyncQueue('create', task);
    res.status(201).json(task);
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const task = await taskService.getTask(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', validateTask, async (req, res) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.body);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    await syncService.addToSyncQueue('update', task);
    res.json(task);
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await taskService.getTask(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const deleted = await taskService.deleteTask(req.params.id);
    if (!deleted) {
      return res.status(500).json({ error: 'Failed to delete task' });
    }
    
    await syncService.addToSyncQueue('delete', task);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;