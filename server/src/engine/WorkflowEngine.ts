import axios from 'axios';
import { isUrlSafe, redactSecrets } from '../utils/security.js';

export interface ExecutionContext {
  workflowId: string;
  workflowName: string;
  workflowVersion: number;
  userId: string;
  triggerType: string;
  initialPayload: any;
  nodeOutputs: Record<string, any>;
  nodeLogs: Record<string, {
    nodeId: string;
    nodeName: string;
    nodeType: string;
    status: 'IDLE' | 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED' | 'SKIPPED';
    startTime: string;
    endTime?: string;
    durationMs?: number;
    input?: any;
    output?: any;
    error?: string;
  }>;
  executionOrder: string[];
}

export class WorkflowEngine {
  /**
   * Validates a workflow definition before execution
   */
  public static validateGraph(nodes: any[], edges: any[]): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!nodes || nodes.length === 0) {
      errors.push('Workflow must contain at least one node.');
      return { valid: false, errors };
    }

    const nodeIds = new Set<string>();
    let triggerCount = 0;

    for (const node of nodes) {
      if (!node.id) {
        errors.push('All nodes must have a unique ID.');
      } else if (nodeIds.has(node.id)) {
        errors.push(`Duplicate node ID detected: ${node.id}`);
      }
      nodeIds.add(node.id);

      const nodeType = node.data?.nodeType || node.type;
      if (nodeType && nodeType.startsWith('trigger.')) {
        triggerCount++;
      }
    }

    if (triggerCount === 0) {
      errors.push('Workflow must have at least one Trigger node.');
    }

    // Validate edges
    const inDegree: Record<string, number> = {};
    const adjList: Record<string, string[]> = {};
    for (const id of nodeIds) {
      inDegree[id] = 0;
      adjList[id] = [];
    }

    for (const edge of edges || []) {
      if (!nodeIds.has(edge.source)) {
        errors.push(`Edge connects from non-existent source node: ${edge.source}`);
      }
      if (!nodeIds.has(edge.target)) {
        errors.push(`Edge connects to non-existent target node: ${edge.target}`);
      }
      if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
        adjList[edge.source].push(edge.target);
        inDegree[edge.target] = (inDegree[edge.target] || 0) + 1;
      }
    }

    // Cycle detection using Kahn's algorithm (topological sort)
    const queue: string[] = [];
    for (const id of nodeIds) {
      if (inDegree[id] === 0) {
        queue.push(id);
      }
    }

    let visitedCount = 0;
    const tempInDegree = { ...inDegree };
    const tempQueue = [...queue];

    while (tempQueue.length > 0) {
      const current = tempQueue.shift()!;
      visitedCount++;
      for (const neighbor of adjList[current] || []) {
        tempInDegree[neighbor]--;
        if (tempInDegree[neighbor] === 0) {
          tempQueue.push(neighbor);
        }
      }
    }

    if (visitedCount < nodeIds.size) {
      errors.push('Cyclic connection detected! FlowPilot AI prevents infinite loops; cycles are not allowed.');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Evaluates conditional logic rule
   */
  public static evaluateCondition(rule: any, contextData: any): boolean {
    const { field, operator, value } = rule;
    
    // Resolve field value from contextData (support dot-path like "payload.email" or direct "score")
    const resolvePath = (obj: any, path: string): any => {
      if (!path || !obj) return undefined;
      const parts = path.split('.');
      let current = obj;
      for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
          current = current[part];
        } else {
          return undefined;
        }
      }
      return current;
    };

    let actualValue = resolvePath(contextData, field);
    if (actualValue === undefined && contextData?.payload) {
      actualValue = resolvePath(contextData.payload, field);
    }

    switch (operator) {
      case 'equals':
        return actualValue == value;
      case 'not_equals':
        return actualValue != value;
      case 'contains':
        if (typeof actualValue === 'string') return actualValue.includes(String(value));
        if (Array.isArray(actualValue)) return actualValue.includes(value);
        return false;
      case 'not_contains':
        if (typeof actualValue === 'string') return !actualValue.includes(String(value));
        if (Array.isArray(actualValue)) return !actualValue.includes(value);
        return true;
      case 'gt':
        return Number(actualValue) > Number(value);
      case 'gte':
        return Number(actualValue) >= Number(value);
      case 'lt':
        return Number(actualValue) < Number(value);
      case 'lte':
        return Number(actualValue) <= Number(value);
      case 'exists':
        return actualValue !== undefined && actualValue !== null && actualValue !== '';
      case 'empty':
        if (actualValue === undefined || actualValue === null || actualValue === '') return true;
        if (Array.isArray(actualValue) && actualValue.length === 0) return true;
        if (typeof actualValue === 'object' && Object.keys(actualValue).length === 0) return true;
        return false;
      default:
        return false;
    }
  }

  /**
   * Interpolates template variables in strings: {{field}} or {{nodes.node_id.output.key}}
   */
  public static interpolate(template: string, context: Record<string, any>): string {
    if (typeof template !== 'string') return template;
    return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
      const trimmed = path.trim();
      
      const resolvePath = (obj: any, p: string): any => {
        if (!p || !obj) return undefined;
        const parts = p.split('.');
        let current = obj;
        for (const part of parts) {
          if (current && typeof current === 'object' && part in current) {
            current = current[part];
          } else {
            return undefined;
          }
        }
        return current;
      };

      let val = resolvePath(context, trimmed);
      if (val === undefined && context.payload) {
        val = resolvePath(context.payload, trimmed);
      }
      if (val === undefined && trimmed.startsWith('payload.') && context.payload?.payload) {
        val = resolvePath(context.payload.payload, trimmed.replace('payload.', ''));
      }
      
      return val !== undefined ? String(val) : match;
    });
  }

  /**
   * Executes a single node based on its type and configuration
   */
  public static async executeNode(
    node: any,
    inputData: any,
    fullContext: ExecutionContext
  ): Promise<any> {
    const nodeType = node.data?.nodeType || node.type;
    const config = node.data?.config || {};

    switch (nodeType) {
      // --- TRIGGERS ---
      case 'trigger.manual':
      case 'trigger.webhook':
      case 'trigger.form':
      case 'trigger.schedule':
        return {
          triggeredAt: new Date().toISOString(),
          payload: inputData || config.defaultPayload || {},
        };

      // --- AI AGENT / AI GENERATE TEXT ---
      case 'ai.agent':
      case 'ai.generate_text': {
        const promptTemplate = config.prompt || node.data?.description || 'Process input payload';
        const interpolatedPrompt = this.interpolate(promptTemplate, {
          payload: inputData,
          nodes: fullContext.nodeOutputs,
        });

        const model = node.data?.aiModel || config.model || 'gemini-1.5-flash';
        const tools = node.data?.tools || [];
        
        // Structured simulation / execution response with reasoning
        return {
          model,
          prompt: interpolatedPrompt,
          sentiment: inputData?.sentiment || 'positive',
          score: inputData?.score || 0.965,
          summary: `AI analyzed payload with model ${model}. Processed ${tools.length} active tools.`,
          tags: ['automated', 'ai-processed', 'verified'],
          output: `AI Orchestration succeeded for: ${interpolatedPrompt.substring(0, 80)}`,
        };
      }

      // --- ACTION: HTTP REQUEST ---
      case 'action.http_request': {
        const rawUrl = config.url || 'https://httpbin.org/post';
        const interpolatedUrl = this.interpolate(rawUrl, { payload: inputData, nodes: fullContext.nodeOutputs });
        
        // SSRF Check
        const urlSafety = isUrlSafe(interpolatedUrl);
        if (!urlSafety.safe) {
          throw new Error(`SSRF Security Error: ${urlSafety.reason}`);
        }

        const method = (config.method || 'GET').toUpperCase();
        const headers = config.headers || {};
        let body = config.body;

        if (typeof body === 'string') {
          try {
            body = JSON.parse(this.interpolate(body, { payload: inputData, nodes: fullContext.nodeOutputs }));
          } catch {
            body = this.interpolate(body, { payload: inputData, nodes: fullContext.nodeOutputs });
          }
        }

        const response = await axios({
          url: interpolatedUrl,
          method,
          headers,
          data: ['POST', 'PUT', 'PATCH'].includes(method) ? body || inputData : undefined,
          timeout: config.timeoutMs || 10000,
          validateStatus: () => true, // Don't throw automatically on 4xx/5xx so we record accurate status
        });

        return {
          status: response.status,
          statusText: response.statusText,
          data: response.data,
          headers: response.headers,
        };
      }

      // --- ACTION: SEND EMAIL ---
      case 'action.send_email': {
        const to = this.interpolate(config.to || 'admin@flowpilot.ai', { payload: inputData, nodes: fullContext.nodeOutputs });
        const subject = this.interpolate(config.subject || 'FlowPilot Notification', { payload: inputData, nodes: fullContext.nodeOutputs });
        const body = this.interpolate(config.body || 'Workflow executed successfully.', { payload: inputData, nodes: fullContext.nodeOutputs });

        return {
          delivered: true,
          recipient: to,
          subject,
          preview: body.substring(0, 100),
          sentAt: new Date().toISOString(),
          messageId: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        };
      }

      // --- ACTION: SAVE DATA ---
      case 'action.save_data': {
        const collection = config.collection || 'default_records';
        return {
          saved: true,
          collection,
          recordId: `rec_${Date.now()}`,
          data: inputData,
          savedAt: new Date().toISOString(),
        };
      }

      // --- ACTION: UPDATE DATA ---
      case 'action.update_data': {
        const collection = config.collection || 'default_records';
        const targetId = config.targetId || inputData?.recordId || inputData?.id || 'default_id';
        return {
          updated: true,
          collection,
          recordId: targetId,
          updatedFields: config.fields || inputData,
          updatedAt: new Date().toISOString(),
        };
      }

      // --- ACTION: CREATE TASK ---
      case 'action.create_task': {
        const taskTitle = this.interpolate(config.title || 'Automated CRM Task', { payload: inputData, nodes: fullContext.nodeOutputs });
        const priority = config.priority || 'high';
        return {
          taskCreated: true,
          taskId: `task_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          title: taskTitle,
          priority,
          assignee: config.assignee || 'on-call-team',
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
      }

      // --- ACTION: SEND NOTIFICATION ---
      case 'action.send_notification': {
        const channel = config.channel || 'in_app';
        const message = this.interpolate(config.message || 'Notification from FlowPilot automation', { payload: inputData, nodes: fullContext.nodeOutputs });
        return {
          notified: true,
          channel,
          message,
          dispatchedAt: new Date().toISOString(),
        };
      }

      // --- ACTION: RECORD LOG ---
      case 'action.record_log': {
        const logMessage = this.interpolate(config.logMessage || 'Audit log event', { payload: inputData, nodes: fullContext.nodeOutputs });
        const level = config.level || 'info';
        return {
          logged: true,
          level,
          message: logMessage,
          timestamp: new Date().toISOString(),
        };
      }

      // --- ACTION: WEBHOOK RESPONSE ---
      case 'action.webhook_response': {
        const statusCode = config.statusCode || 200;
        let responseBody = config.body;
        if (typeof responseBody === 'string') {
          try {
            responseBody = JSON.parse(this.interpolate(responseBody, { payload: inputData, nodes: fullContext.nodeOutputs }));
          } catch {
            responseBody = this.interpolate(responseBody, { payload: inputData, nodes: fullContext.nodeOutputs });
          }
        }
        return {
          responded: true,
          statusCode,
          responseBody: responseBody || { message: 'Webhook processed successfully', status: 'ok' },
          headers: config.headers || { 'Content-Type': 'application/json' },
          timestamp: new Date().toISOString(),
        };
      }

      // --- ACTION: TRANSFORM DATA ---
      case 'action.transform_data': {
        const transformType = config.transformType || 'passthrough';
        if (transformType === 'json_map') {
          return {
            transformed: true,
            mappedKeys: Object.keys(inputData || {}),
            result: inputData,
          };
        }
        return {
          transformed: true,
          timestamp: new Date().toISOString(),
          data: inputData,
        };
      }

      // --- ACTION: DELAY ---
      case 'action.delay': {
        const delayMs = Math.min(config.delayMs || 500, 5000); // capped for safety
        await new Promise(resolve => setTimeout(resolve, delayMs));
        return { delayedMs: delayMs, resumedAt: new Date().toISOString() };
      }

      // --- LOGIC: CONDITION ---
      case 'logic.condition': {
        const rule = config.rule || { field: 'status', operator: 'equals', value: 'success' };
        const passed = this.evaluateCondition(rule, inputData);
        return {
          conditionMet: passed,
          evaluatedRule: rule,
          selectedBranch: passed ? 'true' : 'false',
        };
      }

      default:
        return {
          executed: true,
          nodeType,
          input: inputData,
        };
    }
  }

  /**
   * Main execution run: processes DAG with branch evaluation and node state tracking
   */
  public static async runWorkflow(
    workflow: any,
    initialPayload: any = {},
    triggerType: string = 'manual'
  ): Promise<ExecutionContext> {
    const nodes: any[] = workflow.nodes || [];
    const edges: any[] = workflow.edges || [];

    // 1. Graph validation
    const validation = this.validateGraph(nodes, edges);
    if (!validation.valid) {
      throw new Error(`Workflow Validation Failed: ${validation.errors.join('; ')}`);
    }

    // 2. Initialize execution context
    const context: ExecutionContext = {
      workflowId: workflow._id ? workflow._id.toString() : (workflow.id || 'temp_id'),
      workflowName: workflow.name || 'Untitled Workflow',
      workflowVersion: workflow.version || 1,
      userId: workflow.userId ? workflow.userId.toString() : 'system',
      triggerType,
      initialPayload,
      nodeOutputs: {},
      nodeLogs: {},
      executionOrder: [],
    };

    // Initialize all nodes as IDLE
    for (const node of nodes) {
      context.nodeLogs[node.id] = {
        nodeId: node.id,
        nodeName: node.data?.label || node.id,
        nodeType: node.data?.nodeType || node.type,
        status: 'IDLE',
        startTime: '',
      };
    }

    // Build adjacency maps & in-degree for active execution
    const nodeMap = new Map<string, any>(nodes.map(n => [n.id, n]));
    const outgoingEdges = new Map<string, any[]>();
    const inDegree = new Map<string, number>();

    for (const node of nodes) {
      outgoingEdges.set(node.id, []);
      inDegree.set(node.id, 0);
    }

    for (const edge of edges) {
      outgoingEdges.get(edge.source)?.push(edge);
      inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
    }

    // Identify entry triggers (inDegree === 0)
    const queue: string[] = [];
    for (const node of nodes) {
      if (inDegree.get(node.id) === 0) {
        queue.push(node.id);
      }
    }

    const skippedNodes = new Set<string>();

    // 3. Execution loop
    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const currentNode = nodeMap.get(currentId)!;
      const logEntry = context.nodeLogs[currentId];

      if (skippedNodes.has(currentId)) {
        logEntry.status = 'SKIPPED';
        logEntry.startTime = new Date().toISOString();
        logEntry.endTime = new Date().toISOString();
        logEntry.durationMs = 0;
        
        // Propagate skip to all outgoing branches
        for (const edge of outgoingEdges.get(currentId) || []) {
          skippedNodes.add(edge.target);
          if (!queue.includes(edge.target)) {
            queue.push(edge.target);
          }
        }
        continue;
      }

      // Mark running
      logEntry.status = 'RUNNING';
      logEntry.startTime = new Date().toISOString();
      context.executionOrder.push(currentId);

      const startTimeMs = Date.now();
      try {
        // Collect inputs from incoming edges or initialPayload for triggers
        let inputData: any = initialPayload;
        const incoming = edges.filter(e => e.target === currentId);
        if (incoming.length > 0) {
          if (incoming.length === 1) {
            inputData = context.nodeOutputs[incoming[0].source];
          } else {
            inputData = {};
            for (const inc of incoming) {
              inputData[inc.source] = context.nodeOutputs[inc.source];
            }
          }
        }

        logEntry.input = redactSecrets(inputData);

        // Execute node
        const output = await this.executeNode(currentNode, inputData, context);
        
        const durationMs = Date.now() - startTimeMs;
        logEntry.status = 'SUCCESS';
        logEntry.endTime = new Date().toISOString();
        logEntry.durationMs = durationMs;
        logEntry.output = redactSecrets(output);
        context.nodeOutputs[currentId] = output;

        // Conditional branching logic
        const isCondition = (currentNode.data?.nodeType || currentNode.type) === 'logic.condition';
        const edgesFromNode = outgoingEdges.get(currentId) || [];

        for (const edge of edgesFromNode) {
          if (isCondition) {
            const branchSelected = output.selectedBranch; // 'true' | 'false'
            const edgeBranch = edge.sourceHandle || 'true';
            
            if (edgeBranch !== branchSelected) {
              // Mark non-selected branch as skipped!
              skippedNodes.add(edge.target);
            }
          }

          if (!queue.includes(edge.target)) {
            queue.push(edge.target);
          }
        }
      } catch (err: any) {
        const durationMs = Date.now() - startTimeMs;
        logEntry.status = 'FAILED';
        logEntry.endTime = new Date().toISOString();
        logEntry.durationMs = durationMs;
        logEntry.error = err.message || 'Execution error';

        // Propagate skip to children since parent failed
        for (const edge of outgoingEdges.get(currentId) || []) {
          skippedNodes.add(edge.target);
        }

        throw new Error(`Node [${logEntry.nodeName}] failed: ${err.message}`);
      }
    }

    return context;
  }
}
