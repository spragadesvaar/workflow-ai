import { Router, Response } from 'express';
import { Workflow } from '../models/Workflow.js';
import { WorkflowExecution } from '../models/WorkflowExecution.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { WorkflowEngine } from '../engine/WorkflowEngine.js';

const router = Router();
router.use(requireAuth);

// List user workflows
router.get('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const workflows = await Workflow.find({ userId: req.userId }).sort({ updatedAt: -1 });
    res.json(workflows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Create workflow
router.post('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, nodes, edges, settings } = req.body;
    const webhookSlug = `hook_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const workflow = await Workflow.create({
      userId: req.userId,
      name: name || 'Untitled Workflow',
      description: description || '',
      version: 1,
      status: 'DRAFT',
      nodes: nodes || [],
      edges: edges || [],
      settings: settings || { timeoutMs: 30000, maxRetries: 2, timezone: 'UTC' },
      webhookSlug,
    });

    res.status(201).json(workflow);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get workflow by ID
router.get('/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const workflow = await Workflow.findOne({ _id: req.params.id, userId: req.userId });
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found or access denied' });
      return;
    }
    res.json(workflow);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Update workflow
router.put('/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, description, nodes, edges, status, settings } = req.body;
    const workflow = await Workflow.findOne({ _id: req.params.id, userId: req.userId });
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found or access denied' });
      return;
    }

    if (name !== undefined) workflow.name = name;
    if (description !== undefined) workflow.description = description;
    if (nodes !== undefined) workflow.nodes = nodes;
    if (edges !== undefined) workflow.edges = edges;
    if (status !== undefined) workflow.status = status;
    if (settings !== undefined) workflow.settings = settings;
    workflow.version = (workflow.version || 1) + 1;

    await workflow.save();
    res.json(workflow);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Duplicate workflow
router.post('/:id/duplicate', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const original = await Workflow.findOne({ _id: req.params.id, userId: req.userId });
    if (!original) {
      res.status(404).json({ error: 'Original workflow not found' });
      return;
    }

    const webhookSlug = `hook_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const duplicate = await Workflow.create({
      userId: req.userId,
      name: `${original.name} (Copy)`,
      description: original.description,
      version: 1,
      status: 'DRAFT',
      nodes: original.nodes,
      edges: original.edges,
      settings: original.settings,
      webhookSlug,
    });

    res.status(201).json(duplicate);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Delete workflow
router.delete('/:id', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const deleted = await Workflow.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!deleted) {
      res.status(404).json({ error: 'Workflow not found or access denied' });
      return;
    }
    res.json({ message: 'Workflow deleted successfully', id: req.params.id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Validate graph without executing
router.post('/validate', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { nodes, edges } = req.body;
    const result = WorkflowEngine.validateGraph(nodes, edges);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Execute test run of a workflow (saved or unsaved draft)
router.post('/execute-test', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { workflow, initialPayload } = req.body;
    if (!workflow || !workflow.nodes) {
      res.status(400).json({ error: 'Workflow payload with nodes is required' });
      return;
    }

    const startTime = Date.now();
    let executionRecord: any = null;

    try {
      const executionResult = await WorkflowEngine.runWorkflow(
        workflow,
        initialPayload || {},
        'manual_test'
      );

      const durationMs = Date.now() - startTime;

      // Save execution record
      executionRecord = await WorkflowExecution.create({
        workflowId: workflow._id || workflow.id || '65e9b7a4c2196a0b5a123456',
        workflowName: workflow.name || 'Test Execution',
        workflowVersion: workflow.version || 1,
        userId: req.userId,
        status: 'SUCCESS',
        triggerType: 'manual_test',
        startedAt: new Date(startTime),
        completedAt: new Date(),
        durationMs,
        nodeLogs: executionResult.nodeLogs,
        executionOrder: executionResult.executionOrder,
        finalOutput: executionResult.nodeOutputs,
      });

      res.json({
        success: true,
        executionId: executionRecord._id,
        durationMs,
        nodeLogs: executionResult.nodeLogs,
        executionOrder: executionResult.executionOrder,
        finalOutput: executionResult.nodeOutputs,
      });
    } catch (execErr: any) {
      const durationMs = Date.now() - startTime;
      
      executionRecord = await WorkflowExecution.create({
        workflowId: workflow._id || workflow.id || '65e9b7a4c2196a0b5a123456',
        workflowName: workflow.name || 'Test Execution',
        workflowVersion: workflow.version || 1,
        userId: req.userId,
        status: 'FAILED',
        triggerType: 'manual_test',
        startedAt: new Date(startTime),
        completedAt: new Date(),
        durationMs,
        nodeLogs: {},
        executionOrder: [],
        error: execErr.message,
      });

      res.status(422).json({
        success: false,
        executionId: executionRecord._id,
        error: execErr.message,
        durationMs,
      });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
