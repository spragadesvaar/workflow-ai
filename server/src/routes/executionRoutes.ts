import { Router, Response } from 'express';
import { WorkflowExecution } from '../models/WorkflowExecution.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// List executions for user
router.get('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const executions = await WorkflowExecution.find({ userId: req.userId })
      .sort({ startedAt: -1 })
      .limit(50);
    res.json(executions);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get specific execution by ID
router.get('/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const execution = await WorkflowExecution.findOne({ _id: req.params.id, userId: req.userId });
    if (!execution) {
      res.status(404).json({ error: 'Execution record not found' });
      return;
    }
    res.json(execution);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
