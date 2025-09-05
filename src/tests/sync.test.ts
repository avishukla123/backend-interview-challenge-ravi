import request from 'supertest';
import express from 'express';
import syncRouter from '../routes/sync';
import { SyncService } from '../services/syncService';

// Mock the service
jest.mock('../src/services/syncService');

const app = express();
app.use(express.json());
app.use('/sync', syncRouter);

describe('Sync API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /sync should process sync queue', async () => {
    (SyncService.prototype.processSyncQueue as jest.Mock).mockResolvedValue({
      processed: 3,
      errors: 0
    });

    const response = await request(app).post('/sync');
    
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'Sync completed successfully',
      processed: 3,
      errors: 0
    });
    expect(SyncService.prototype.processSyncQueue).toHaveBeenCalled();
  });

  test('POST /sync should handle errors', async () => {
    (SyncService.prototype.processSyncQueue as jest.Mock).mockRejectedValue(new Error('Sync failed'));

    const response = await request(app).post('/sync');
    
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: 'Sync failed' });
  });
});