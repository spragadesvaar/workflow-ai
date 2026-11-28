import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config/index.js';
import { WorkflowEngine } from '../engine/WorkflowEngine.js';

export interface WorkflowDraftResult {
  name: string;
  description: string;
  explanation: string;
  nodes: any[];
  edges: any[];
}

export class AiService {
  private static genAI: GoogleGenerativeAI | null = config.geminiApiKey 
    ? new GoogleGenerativeAI(config.geminiApiKey) 
    : null;

  /**
   * Generates or modifies a workflow definition based on natural language input
   */
  public static async processWorkflowPrompt(
    prompt: string,
    existingWorkflow?: { name?: string; description?: string; nodes?: any[]; edges?: any[] }
  ): Promise<WorkflowDraftResult> {
    if (this.genAI) {
      try {
        return await this.callGemini(prompt, existingWorkflow);
      } catch (err: any) {
        console.warn('Gemini API call failed, falling back to local workflow intelligence engine:', err.message);
        return this.localIntelligentParser(prompt, existingWorkflow);
      }
    }

    return this.localIntelligentParser(prompt, existingWorkflow);
  }

  /**
   * Calls Google Gemini with strict structured JSON instructions
   */
  private static async callGemini(
    prompt: string,
    existingWorkflow?: any
  ): Promise<WorkflowDraftResult> {
    const model = this.genAI!.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const systemInstruction = `
You are the FlowPilot AI Principal Automation Architect.
Transform the user prompt into a valid, production-ready FlowPilot AI workflow JSON.
Allowed node types:
- Triggers: 'trigger.webhook', 'trigger.manual', 'trigger.schedule', 'trigger.form'
- AI: 'ai.agent', 'ai.generate_text'
- Actions: 'action.send_email', 'action.http_request', 'action.save_data', 'action.transform_data', 'action.delay', 'action.webhook_response'
- Conditions: 'logic.condition'

If modifying an existing workflow, preserve existing nodes and IDs while adding, removing, or adjusting connections as requested.

Respond with strict JSON matching this structure:
{
  "name": "string",
  "description": "string",
  "explanation": "concise explanation of what this automation does and any configuration notes",
  "nodes": [
    {
      "id": "unique_string",
      "type": "triggerNode | aiAgentNode | actionNode | conditionNode",
      "position": { "x": 100, "y": 200 },
      "data": {
        "label": "string",
        "description": "string",
        "nodeType": "trigger.* | ai.* | action.* | logic.*",
        "config": {}
      }
    }
  ],
  "edges": [
    {
      "id": "e_source_target",
      "source": "source_node_id",
      "target": "target_node_id",
      "sourceHandle": "true | false (optional for conditions)",
      "animated": true
    }
  ]
}
`;

    const userMessage = existingWorkflow && existingWorkflow.nodes?.length > 0
      ? `Existing Workflow:\n${JSON.stringify(existingWorkflow, null, 2)}\n\nUser Modification Instruction:\n${prompt}`
      : `User Automation Request:\n${prompt}`;

    const result = await model.generateContent([
      { text: systemInstruction },
      { text: userMessage }
    ]);

    const responseText = result.response.text();
    const parsed = JSON.parse(responseText);

    // Validate generated graph
    const validation = WorkflowEngine.validateGraph(parsed.nodes || [], parsed.edges || []);
    if (!validation.valid) {
      console.warn('AI generated graph had validation warnings:', validation.errors);
    }

    return parsed;
  }

  /**
   * Built-in intelligent semantic parser for reliable zero-credential execution & testing
   */
  public static localIntelligentParser(
    prompt: string,
    existingWorkflow?: any
  ): WorkflowDraftResult {
    const lower = prompt.toLowerCase();

    // Check if modifying existing workflow
    if (existingWorkflow && existingWorkflow.nodes && existingWorkflow.nodes.length > 0) {
      const nodes = [...existingWorkflow.nodes];
      const edges = [...existingWorkflow.edges];

      if (lower.includes('add') && lower.includes('email')) {
        const emailNodeId = `action_email_${Date.now()}`;
        const lastNode = nodes[nodes.length - 1];
        const newX = (lastNode?.position?.x || 300) + 260;
        const newY = lastNode?.position?.y || 200;

        nodes.push({
          id: emailNodeId,
          type: 'actionNode',
          position: { x: newX, y: newY },
          data: {
            label: 'Send Email Alert',
            description: 'Notify admin of workflow completion',
            nodeType: 'action.send_email',
            config: {
              to: 'admin@flowpilot.ai',
              subject: 'FlowPilot Automation Update',
              body: 'Automation completed successfully with payload: {{payload}}',
            },
          },
        });

        if (lastNode) {
          edges.push({
            id: `e_${lastNode.id}_${emailNodeId}`,
            source: lastNode.id,
            target: emailNodeId,
            animated: true,
          });
        }

        return {
          name: existingWorkflow.name || 'Modified Workflow',
          description: existingWorkflow.description || 'Updated with email notification',
          explanation: 'Added an automated email notification node to the end of the workflow sequence.',
          nodes,
          edges,
        };
      }

      if (lower.includes('condition') || lower.includes('if')) {
        const condId = `cond_${Date.now()}`;
        const lastNode = nodes[nodes.length - 1];
        const newX = (lastNode?.position?.x || 300) + 260;
        const newY = lastNode?.position?.y || 200;

        nodes.push({
          id: condId,
          type: 'conditionNode',
          position: { x: newX, y: newY },
          data: {
            label: 'Evaluate Condition',
            description: 'Branch based on payload score',
            nodeType: 'logic.condition',
            config: {
              rule: { field: 'score', operator: 'gte', value: 0.8 },
            },
          },
        });

        if (lastNode) {
          edges.push({
            id: `e_${lastNode.id}_${condId}`,
            source: lastNode.id,
            target: condId,
            animated: true,
          });
        }

        return {
          name: existingWorkflow.name || 'Conditional Workflow',
          description: existingWorkflow.description || 'Updated with condition branch',
          explanation: 'Inserted an If/Else condition node evaluating whether score >= 0.8.',
          nodes,
          edges,
        };
      }
    }

    // New workflow generation based on semantic intent
    let triggerType = 'trigger.manual';
    let triggerLabel = 'Manual Trigger';
    let triggerDesc = 'Trigger automation manually or via API';

    if (lower.includes('webhook') || lower.includes('hook') || lower.includes('api')) {
      triggerType = 'trigger.webhook';
      triggerLabel = 'Webhook Trigger';
      triggerDesc = 'Listens for inbound HTTP POST events';
    } else if (lower.includes('form') || lower.includes('submit') || lower.includes('contact')) {
      triggerType = 'trigger.form';
      triggerLabel = 'Form Submission';
      triggerDesc = 'Triggers on incoming customer form entry';
    } else if (lower.includes('schedule') || lower.includes('cron') || lower.includes('every')) {
      triggerType = 'trigger.schedule';
      triggerLabel = 'Scheduled Trigger';
      triggerDesc = 'Runs periodically on predefined schedule';
    }

    const triggerId = 'trigger_root';
    const aiNodeId = 'ai_agent_orchestrator';
    const action1Id = 'action_create_task';
    const action2Id = 'action_notify_admin';
    const action3Id = 'action_respond';

    const nodes = [
      {
        id: triggerId,
        type: 'triggerNode',
        position: { x: 80, y: 220 },
        data: {
          label: triggerLabel,
          description: triggerDesc,
          nodeType: triggerType,
          config: {
            defaultPayload: {
              customerEmail: 'alex@aistudio.io',
              message: 'Interested in enterprise automation integration',
              source: 'landing_page',
            },
          },
        },
      },
      {
        id: aiNodeId,
        type: 'aiAgentNode',
        position: { x: 360, y: 150 },
        data: {
          label: 'AI Agent',
          description: 'Autonomous agent utilizing tools to analyze query',
          nodeType: 'ai.agent',
          aiModel: 'GPT-4o',
          maxIterations: 10,
          memoryLimit: '50k tokens',
          tools: [
            { id: 't1', name: 'Tool #1: CRM lookup', type: 'crm' },
            { id: 't2', name: 'Tool #2: Web search', type: 'search' },
            { id: 't3', name: 'Tool #3: Calculator', type: 'math' },
            { id: 't4', name: 'Tool #4: Chat history', type: 'chat' },
          ],
          config: {
            prompt: 'Analyze customer request: {{payload.message}} and extract sentiment and VIP status.',
          },
        },
      },
      {
        id: action1Id,
        type: 'actionNode',
        position: { x: 740, y: 100 },
        data: {
          label: 'Create new task',
          description: 'Saves actionable task into CRM',
          nodeType: 'action.save_data',
          config: {
            collection: 'crm_tasks',
          },
        },
      },
      {
        id: action2Id,
        type: 'actionNode',
        position: { x: 740, y: 220 },
        data: {
          label: 'Notify admin',
          description: 'Sends email or push notification to team lead',
          nodeType: 'action.send_email',
          config: {
            to: 'admin@aistudio.io',
            subject: 'New VIP Lead Qualified',
            body: 'Customer message analyzed with score: {{nodes.ai_agent_orchestrator.output.score}}',
          },
        },
      },
      {
        id: action3Id,
        type: 'actionNode',
        position: { x: 740, y: 340 },
        data: {
          label: 'Write the answer',
          description: 'Dispatches automated response back to customer',
          nodeType: 'action.http_request',
          config: {
            url: 'https://httpbin.org/post',
            method: 'POST',
            body: '{"status": "received", "ticketId": "{{payload.source}}"}',
          },
        },
      },
    ];

    const edges = [
      {
        id: `e_${triggerId}_${aiNodeId}`,
        source: triggerId,
        target: aiNodeId,
        animated: true,
      },
      {
        id: `e_${aiNodeId}_${action1Id}`,
        source: aiNodeId,
        target: action1Id,
      },
      {
        id: `e_${aiNodeId}_${action2Id}`,
        source: aiNodeId,
        target: action2Id,
      },
      {
        id: `e_${aiNodeId}_${action3Id}`,
        source: aiNodeId,
        target: action3Id,
      },
    ];

    return {
      name: lower.includes('client') ? 'Client bot' : 'AI Automation Pipeline',
      description: `Engineered from prompt: "${prompt.substring(0, 70)}..."`,
      explanation: `Created a 5-node workflow starting with ${triggerLabel}, routing into an AI Agent with 4 tool connectors, and fanning out into CRM task creation, admin notification, and automated response.`,
      nodes,
      edges,
    };
  }
}
