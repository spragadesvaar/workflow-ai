import { Router, Response } from 'express';
import { Workflow } from '../models/Workflow.js';
import { WorkflowExecution } from '../models/WorkflowExecution.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const [
      totalWorkflows,
      activeWorkflows,
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      recentExecutions
    ] = await Promise.all([
      Workflow.countDocuments({ userId }),
      Workflow.countDocuments({ userId, status: 'ACTIVE' }),
      WorkflowExecution.countDocuments({ userId }),
      WorkflowExecution.countDocuments({ userId, status: 'SUCCESS' }),
      WorkflowExecution.countDocuments({ userId, status: 'FAILED' }),
      WorkflowExecution.find({ userId })
        .sort({ startedAt: -1 })
        .limit(10)
        .select('workflowName status triggerType startedAt durationMs error')
    ]);

    const successRate = totalExecutions > 0 
      ? Math.round((successfulExecutions / totalExecutions) * 100) 
      : 100;

    res.json({
      totalWorkflows,
      activeWorkflows,
      totalExecutions,
      successfulExecutions,
      failedExecutions,
      successRate,
      recentActivity: recentExecutions.map(e => ({
        id: e._id.toString(),
        workflowName: e.workflowName,
        status: e.status,
        triggerType: e.triggerType,
        startedAt: e.startedAt,
        durationMs: e.durationMs || 0,
        error: e.error,
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
