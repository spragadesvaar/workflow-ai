import { Router, Request, Response } from 'express';
import { Workflow } from '../models/Workflow.js';
import { WorkflowExecution } from '../models/WorkflowExecution.js';
import { WorkflowEngine } from '../engine/WorkflowEngine.js';

const router = Router();

// Public webhook endpoint
router.post('/:slug', async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;
    const workflow = await Workflow.findOne({ webhookSlug: slug, status: 'ACTIVE' });
    
    if (!workflow) {
      res.status(404).json({ error: 'Webhook not found or workflow is not active' });
      return;
    }

    const startTime = Date.now();
    try {
      const result = await WorkflowEngine.runWorkflow(workflow, req.body, 'webhook');
      const durationMs = Date.now() - startTime;

      await WorkflowExecution.create({
        workflowId: workflow._id,
        workflowName: workflow.name,
        workflowVersion: workflow.version,
        userId: workflow.userId,
        status: 'SUCCESS',
        triggerType: 'webhook',
        startedAt: new Date(startTime),
        completedAt: new Date(),
        durationMs,
        nodeLogs: result.nodeLogs,
        executionOrder: result.executionOrder,
        finalOutput: result.nodeOutputs,
      });

      res.json({
        success: true,
        workflowId: workflow._id,
        durationMs,
        output: result.nodeOutputs,
      });
    } catch (execErr: any) {
      const durationMs = Date.now() - startTime;
      await WorkflowExecution.create({
        workflowId: workflow._id,
        workflowName: workflow.name,
        workflowVersion: workflow.version,
        userId: workflow.userId,
        status: 'FAILED',
        triggerType: 'webhook',
        startedAt: new Date(startTime),
        completedAt: new Date(),
        durationMs,
        nodeLogs: {},
        executionOrder: [],
        error: execErr.message,
      });

      res.status(500).json({
        success: false,
        error: execErr.message,
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
