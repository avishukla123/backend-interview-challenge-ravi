import express from 'express';
import { SyncService } from '../services/syncService';

const router = express.Router();
const syncService = new SyncService();

syncService.initialize().catch(console.error);

router.post('/', async (req, res) => {
  try {
    const result = await syncService.processSyncQueue();
    res.json({
      message: 'Sync completed successfully',
      processed: result.processed,
      errors: result.errors
    });
  } catch (error) {
    console.error('Error during sync:', error);
    res.status(500).json({ error: 'Sync failed' });
  }
});

router.get('/queue', async (req, res) => {
  try {
    const queue = await syncService.getSyncQueue();
    res.json(queue);
  } catch (error) {
    console.error('Error fetching sync queue:', error);
    res.status(500).json({ error: 'Failed to fetch sync queue' });
  }
});

export default router;