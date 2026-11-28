import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { connectDatabase } from './db/connection.js';
import authRoutes from './routes/authRoutes.js';
import workflowRoutes from './routes/workflowRoutes.js';
import executionRoutes from './routes/executionRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';
import { User } from './models/User.js';
import { Workflow } from './models/Workflow.js';
import { WorkflowExecution } from './models/WorkflowExecution.js';
import { hashPassword } from './utils/security.js';

const app = express();

// Security and parser middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'FlowPilot AI Core Engine',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/webhooks', webhookRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Auto-seed default user & template workflow if empty
async function seedInitialData() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log('🌱 Seeding initial demo workspace user and default workflow...');
    const passwordHash = await hashPassword('flowpilot123');
    const demoUser = await User.create({
      email: 'alex@aistudio.io',
      name: 'Alex Rivera',
      passwordHash,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
    });

    const triggerId = 'trigger_telegram_1';
    const aiNodeId = 'agent_923';
    const action1 = 'action_task_1';
    const action2 = 'action_notify_1';
    const action3 = 'action_answer_1';

    const defaultWorkflow = await Workflow.create({
      userId: demoUser._id,
      name: 'Client bot',
      description: 'Autonomous customer routing & VIP escalation agent',
      version: 1,
      status: 'ACTIVE',
      webhookSlug: 'client-bot-webhook',
      nodes: [
        {
          id: triggerId,
          type: 'triggerNode',
          position: { x: 80, y: 220 },
          data: {
            label: 'Telegram message',
            description: 'Inbound message trigger from Telegram bot channel',
            nodeType: 'trigger.webhook',
            config: {
              defaultPayload: {
                message: 'Inquiring about enterprise SLA and pricing',
                sentiment: 'positive',
                score: 0.982,
              },
            },
          },
        },
        {
          id: aiNodeId,
          type: 'aiAgentNode',
          position: { x: 380, y: 140 },
          data: {
            label: 'AI Agent',
            description: 'Autonomous agent capable of utilizing provided tools to answer complex user queries.',
            nodeType: 'ai.agent',
            aiModel: 'GPT-4o',
            maxIterations: 10,
            memoryLimit: '50k tokens',
            tools: [
              { id: '1', name: 'Tool #1: CRM lookup', type: 'crm' },
              { id: '2', name: 'Tool #2: Web search', type: 'search' },
              { id: '3', name: 'Tool #3: Calculator', type: 'calc' },
              { id: '4', name: 'Tool #4: Chat history', type: 'history' },
            ],
            config: {
              prompt: 'Evaluate customer intent and route to task creation, admin notification, or direct response.',
            },
          },
        },
        {
          id: action1,
          type: 'actionNode',
          position: { x: 740, y: 100 },
          data: {
            label: 'Create new task',
            description: 'Inserts high priority ticket into CRM database',
            nodeType: 'action.save_data',
            config: { collection: 'crm_tickets' },
          },
        },
        {
          id: action2,
          type: 'actionNode',
          position: { x: 740, y: 220 },
          data: {
            label: 'Notify admin',
            description: 'Dispatches emergency ping to on-call support team',
            nodeType: 'action.send_email',
            config: {
              to: 'admin@aistudio.io',
              subject: 'Customer Escalation Notification',
              body: 'High sentiment lead received: {{payload.message}}',
            },
          },
        },
        {
          id: action3,
          type: 'actionNode',
          position: { x: 740, y: 340 },
          data: {
            label: 'Write the answer',
            description: 'Generates conversational reply back to channel',
            nodeType: 'action.http_request',
            config: {
              url: 'https://httpbin.org/post',
              method: 'POST',
            },
          },
        },
      ],
      edges: [
        { id: `e_${triggerId}_${aiNodeId}`, source: triggerId, target: aiNodeId, animated: true },
        { id: `e_${aiNodeId}_${action1}`, source: aiNodeId, target: action1 },
        { id: `e_${aiNodeId}_${action2}`, source: aiNodeId, target: action2 },
        { id: `e_${aiNodeId}_${action3}`, source: aiNodeId, target: action3 },
      ],
    });

    // Create an initial sample execution record for real dashboard stats
    await WorkflowExecution.create({
      workflowId: defaultWorkflow._id,
      workflowName: defaultWorkflow.name,
      workflowVersion: 1,
      userId: demoUser._id,
      status: 'SUCCESS',
      triggerType: 'webhook',
      startedAt: new Date(Date.now() - 3600000),
      completedAt: new Date(Date.now() - 3598500),
      durationMs: 1500,
      nodeLogs: {
        [triggerId]: {
          nodeId: triggerId,
          nodeName: 'Telegram message',
          nodeType: 'trigger.webhook',
          status: 'SUCCESS',
          durationMs: 12,
          output: { received: true, sender: '@enterprise_lead' },
        },
        [aiNodeId]: {
          nodeId: aiNodeId,
          nodeName: 'AI Agent',
          nodeType: 'ai.agent',
          status: 'SUCCESS',
          durationMs: 840,
          output: { sentiment: 'positive', score: 0.982, summary: 'User highly satisfied with speed' },
        },
        [action2]: {
          nodeId: action2,
          nodeName: 'Notify admin',
          nodeType: 'action.send_email',
          status: 'SUCCESS',
          durationMs: 320,
          output: { delivered: true, recipient: 'admin@aistudio.io' },
        },
      },
      executionOrder: [triggerId, aiNodeId, action2],
      finalOutput: { status: 'processed', score: 0.982 },
    });

    console.log('✅ Demo user seeded: alex@aistudio.io / flowpilot123');
  }
}

// Start server
async function startServer() {
  try {
    await connectDatabase();
    await seedInitialData();

    app.listen(config.port, () => {
      console.log(`🚀 FlowPilot AI Backend listening on port ${config.port} (${config.nodeEnv})`);
      console.log(`📡 Health endpoint: http://localhost:${config.port}/health`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
