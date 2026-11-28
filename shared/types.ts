// ============================================================
// FlowPilot AI - Shared Domain Types & Schema Interfaces
// ============================================================

export type WorkflowStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED';

export type ExecutionLifecycleStatus = 
  | 'DRAFT' 
  | 'VALIDATING' 
  | 'READY' 
  | 'RUNNING' 
  | 'SUCCESS' 
  | 'FAILED' 
  | 'CANCELLED';

export type NodeExecutionStatus = 
  | 'IDLE' 
  | 'PENDING' 
  | 'RUNNING' 
  | 'SUCCESS' 
  | 'FAILED' 
  | 'SKIPPED';

export type NodeType = 
  // Triggers
  | 'trigger.manual'
  | 'trigger.webhook'
  | 'trigger.schedule'
  | 'trigger.form'
  // AI
  | 'ai.agent'
  | 'ai.generate_text'
  // Actions
  | 'action.send_email'
  | 'action.http_request'
  | 'action.save_data'
  | 'action.update_data'
  | 'action.create_task'
  | 'action.send_notification'
  | 'action.record_log'
  | 'action.transform_data'
  | 'action.webhook_response'
  | 'action.delay'
  // Logic
  | 'logic.condition';

export type ConditionOperator = 
  | 'equals' 
  | 'not_equals' 
  | 'contains' 
  | 'not_contains' 
  | 'gt' 
  | 'gte' 
  | 'lt' 
  | 'lte' 
  | 'exists' 
  | 'empty';

export interface ConditionRule {
  field: string;
  operator: ConditionOperator;
  value?: any;
}

export interface ConditionGroup {
  logicalOperator: 'AND' | 'OR';
  rules: ConditionRule[];
}

export interface WorkflowNodeData {
  label: string;
  description?: string;
  nodeType: NodeType;
  config: Record<string, any>;
  // AI specific properties
  aiModel?: string;
  tools?: Array<{ id: string; name: string; type: string }>;
  maxIterations?: number;
  memoryLimit?: string;
  // Execution transient state (for live visualization)
  status?: NodeExecutionStatus;
  executionDurationMs?: number;
  errorMessage?: string;
  outputData?: any;
}

export interface WorkflowNode {
  id: string;
  type: string; // custom React Flow node type (e.g., 'triggerNode', 'aiAgentNode', 'actionNode', 'conditionNode')
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string; // e.g. 'true' | 'false' for condition branching
  targetHandle?: string;
  label?: string;
  animated?: boolean;
}

export interface WorkflowDefinition {
  id?: string;
  userId?: string;
  name: string;
  description: string;
  version: number;
  status: WorkflowStatus;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  settings?: {
    timeoutMs?: number;
    maxRetries?: number;
    timezone?: string;
  };
  webhookSlug?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExecutionLogItem {
  nodeId: string;
  nodeName: string;
  nodeType: NodeType;
  status: NodeExecutionStatus;
  startTime: string;
  endTime?: string;
  durationMs?: number;
  input?: any;
  output?: any;
  error?: string;
}

export interface WorkflowExecutionRecord {
  id: string;
  workflowId: string;
  workflowName: string;
  workflowVersion: number;
  userId: string;
  status: ExecutionLifecycleStatus;
  triggerType: string;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  nodeLogs: Record<string, ExecutionLogItem>;
  executionOrder: string[];
  finalOutput?: any;
  error?: string;
}

export interface DashboardMetrics {
  totalWorkflows: number;
  activeWorkflows: number;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  successRate: number;
  recentActivity: Array<{
    id: string;
    workflowId: string;
    workflowName: string;
    status: ExecutionLifecycleStatus;
    triggerType: string;
    startedAt: string;
    durationMs: number;
  }>;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
  apiKeyGemini?: string;
  apiKeyOpenAI?: string;
  defaultModel?: string;
}
