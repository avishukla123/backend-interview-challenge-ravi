import { Request, Response, NextFunction } from 'express';

export const validateTask = (req: Request, res: Response, next: NextFunction): void => {
  const { title, description, status } = req.body;

  if (title && typeof title !== 'string') {
    res.status(400).json({ error: 'Title must be a string' });
    return;
  }

  if (description && typeof description !== 'string') {
    res.status(400).json({ error: 'Description must be a string' });
    return;
  }

  if (status && !['pending', 'completed'].includes(status)) {
    res.status(400).json({ error: 'Status must be either "pending" or "completed"' });
    return;
  }

  next();
};