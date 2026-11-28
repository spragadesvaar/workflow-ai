import { describe, it, expect } from 'vitest';
import { WorkflowEngine } from '../engine/WorkflowEngine.js';
import { isUrlSafe } from '../utils/security.js';
import { AiService } from '../services/aiService.js';

describe('WorkflowEngine Graph Validation', () => {
  it('should validate a valid DAG with trigger and actions', () => {
    const nodes = [
      { id: 'n1', type: 'triggerNode', data: { nodeType: 'trigger.manual', label: 'Start' } },
      { id: 'n2', type: 'actionNode', data: { nodeType: 'action.save_data', label: 'Save' } }
    ];
    const edges = [
      { id: 'e1', source: 'n1', target: 'n2' }
    ];

    const result = WorkflowEngine.validateGraph(nodes, edges);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject a workflow with no trigger node', () => {
    const nodes = [
      { id: 'n1', type: 'actionNode', data: { nodeType: 'action.save_data', label: 'Save' } }
    ];
    const edges: any[] = [];

    const result = WorkflowEngine.validateGraph(nodes, edges);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Workflow must have at least one Trigger node.');
  });

  it('should reject a cyclic graph to prevent infinite loops', () => {
    const nodes = [
      { id: 'n1', type: 'triggerNode', data: { nodeType: 'trigger.manual', label: 'Start' } },
      { id: 'n2', type: 'actionNode', data: { nodeType: 'action.transform_data', label: 'Transform' } },
      { id: 'n3', type: 'actionNode', data: { nodeType: 'action.send_email', label: 'Email' } }
    ];
    // n1 -> n2 -> n3 -> n2 (Cycle between n2 and n3)
    const edges = [
      { id: 'e1', source: 'n1', target: 'n2' },
      { id: 'e2', source: 'n2', target: 'n3' },
      { id: 'e3', source: 'n3', target: 'n2' }
    ];

    const result = WorkflowEngine.validateGraph(nodes, edges);
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toMatch(/Cyclic connection detected/);
  });
});

describe('SSRF Protection Security', () => {
  it('should reject localhost and loopback addresses', () => {
    expect(isUrlSafe('http://localhost:8080/admin').safe).toBe(false);
    expect(isUrlSafe('http://127.0.0.1:3000').safe).toBe(false);
    expect(isUrlSafe('http://0.0.0.0').safe).toBe(false);
  });

  it('should reject AWS/Cloud metadata service address', () => {
    expect(isUrlSafe('http://169.254.169.254/latest/meta-data').safe).toBe(false);
  });

  it('should reject private RFC 1918 addresses', () => {
    expect(isUrlSafe('http://192.168.1.1/secret').safe).toBe(false);
    expect(isUrlSafe('http://10.0.0.1/db').safe).toBe(false);
    expect(isUrlSafe('http://172.16.0.5/api').safe).toBe(false);
  });

  it('should allow valid public external URLs', () => {
    expect(isUrlSafe('https://api.github.com/events').safe).toBe(true);
    expect(isUrlSafe('https://httpbin.org/post').safe).toBe(true);
  });
});

describe('Condition Evaluator & Branching', () => {
  it('should correctly evaluate equals, gt, and contains rules', () => {
    const context = { score: 95, tag: 'urgent', user: { email: 'test@example.com' } };

    expect(WorkflowEngine.evaluateCondition({ field: 'score', operator: 'gt', value: 90 }, context)).toBe(true);
    expect(WorkflowEngine.evaluateCondition({ field: 'score', operator: 'gt', value: 100 }, context)).toBe(false);
    expect(WorkflowEngine.evaluateCondition({ field: 'tag', operator: 'equals', value: 'urgent' }, context)).toBe(true);
    expect(WorkflowEngine.evaluateCondition({ field: 'user.email', operator: 'contains', value: 'example.com' }, context)).toBe(true);
  });

  it('should correctly branch and skip the inactive condition path', async () => {
    const workflow = {
      name: 'Branching Test',
      version: 1,
      nodes: [
        { id: 't1', type: 'triggerNode', data: { nodeType: 'trigger.manual', label: 'Trigger' } },
        { id: 'c1', type: 'conditionNode', data: { nodeType: 'logic.condition', label: 'Check Score', config: { rule: { field: 'score', operator: 'gte', value: 80 } } } },
        { id: 'a_true', type: 'actionNode', data: { nodeType: 'action.save_data', label: 'High Score Action' } },
        { id: 'a_false', type: 'actionNode', data: { nodeType: 'action.send_notification', label: 'Low Score Action' } },
      ],
      edges: [
        { id: 'e1', source: 't1', target: 'c1' },
        { id: 'e2', source: 'c1', target: 'a_true', sourceHandle: 'true' },
        { id: 'e3', source: 'c1', target: 'a_false', sourceHandle: 'false' },
      ],
    };

    // Execute with score = 95 (Should select TRUE branch, SKIP FALSE branch)
    const result = await WorkflowEngine.runWorkflow(workflow, { score: 95 });

    expect(result.nodeLogs['a_true'].status).toBe('SUCCESS');
    expect(result.nodeLogs['a_false'].status).toBe('SKIPPED');
  });
});

describe('Action Node Operation Handlers', () => {
  it('should successfully execute action.create_task and action.update_data', async () => {
    const workflow = {
      name: 'Task & Data Workflow',
      version: 1,
      nodes: [
        { id: 't1', type: 'triggerNode', data: { nodeType: 'trigger.manual', label: 'Start' } },
        { id: 'a1', type: 'actionNode', data: { nodeType: 'action.create_task', label: 'New Task', config: { title: 'Review VIP lead: {{payload.client}}', priority: 'critical' } } },
        { id: 'a2', type: 'actionNode', data: { nodeType: 'action.update_data', label: 'Update DB', config: { collection: 'crm_leads', targetId: 'lead_123' } } },
        { id: 'a3', type: 'actionNode', data: { nodeType: 'action.webhook_response', label: 'Webhook Reply', config: { statusCode: 201, body: '{"success": true}' } } },
      ],
      edges: [
        { id: 'e1', source: 't1', target: 'a1' },
        { id: 'e2', source: 'a1', target: 'a2' },
        { id: 'e3', source: 'a2', target: 'a3' },
      ],
    };

    const result = await WorkflowEngine.runWorkflow(workflow, { client: 'Acme Corp' });

    expect(result.nodeLogs['a1'].output.taskCreated).toBe(true);
    expect(result.nodeLogs['a1'].output.title).toBe('Review VIP lead: Acme Corp');
    expect(result.nodeLogs['a2'].output.updated).toBe(true);
    expect(result.nodeLogs['a3'].output.statusCode).toBe(201);
  });
});

describe('AI Workflow Intelligent Generator', () => {
  it('should parse natural language into valid multi-node workflow DAG', () => {
    const draft = AiService.localIntelligentParser(
      'When someone submits my contact form, analyze sentiment with AI, save to CRM, and notify admin'
    );

    expect(draft.nodes.length).toBeGreaterThanOrEqual(4);
    expect(draft.edges.length).toBeGreaterThanOrEqual(3);
    
    // Must contain a trigger node
    const hasTrigger = draft.nodes.some(n => n.type === 'triggerNode' || n.data?.nodeType?.startsWith('trigger.'));
    expect(hasTrigger).toBe(true);

    // Validate graph is DAG
    const validation = WorkflowEngine.validateGraph(draft.nodes, draft.edges);
    expect(validation.valid).toBe(true);
  });
});
