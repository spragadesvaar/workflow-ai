import React, { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Connection,
  Edge,
  Node,
  NodeChange,
  EdgeChange,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { TriggerNode } from '../nodes/TriggerNode.js';
import { AiAgentNode } from '../nodes/AiAgentNode.js';
import { ActionNode } from '../nodes/ActionNode.js';
import { ConditionNode } from '../nodes/ConditionNode.js';
import { AiChatDrawer } from './AiChatDrawer.js';
import { LiveLogsDrawer } from './LiveLogsDrawer.js';

interface WorkflowEditorProps {
  nodes: Node[];
  edges: Edge[];
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
  selectedNodeId: string | null;
  setSelectedNodeId: (id: string | null) => void;
  currentWorkflow: any;
  onApplyWorkflowDraft: (draft: any) => void;
  executionLogs: Record<string, any>;
  executionOrder: string[];
  executionStatus: 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  executionDurationMs?: number;
}

const WorkflowEditorInner: React.FC<WorkflowEditorProps> = ({
  nodes,
  edges,
  setNodes,
  setEdges,
  selectedNodeId,
  setSelectedNodeId,
  currentWorkflow,
  onApplyWorkflowDraft,
  executionLogs,
  executionOrder,
  executionStatus,
  executionDurationMs,
}) => {
  const reactFlowInstance = useReactFlow();

  const nodeTypes = useMemo(
    () => ({
      triggerNode: TriggerNode,
      aiAgentNode: AiAgentNode,
      actionNode: ActionNode,
      conditionNode: ConditionNode,
    }),
    []
  );

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: '#8B5CF6', strokeWidth: 2 },
          },
          eds
        )
      ),
    [setEdges]
  );

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNodeId(node.id);
    },
    [setSelectedNodeId]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  // Support Drag and Drop from NodeLibrary onto the canvas
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const rawData = event.dataTransfer.getData('application/flowpilot-node');
      if (!rawData) return;

      try {
        const item = JSON.parse(rawData);
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        let flowNodeType = 'actionNode';
        if (item.type.startsWith('trigger.')) flowNodeType = 'triggerNode';
        else if (item.type === 'ai.agent') flowNodeType = 'aiAgentNode';
        else if (item.type === 'logic.condition') flowNodeType = 'conditionNode';

        const newNodeId = `node_${Date.now()}`;
        const newNode: Node = {
          id: newNodeId,
          type: flowNodeType,
          position,
          data: {
            label: item.label,
            nodeType: item.type,
            description: item.desc,
            config: {},
          },
        };

        setNodes((nds) => [...nds, newNode]);
        setSelectedNodeId(newNodeId);
      } catch (err) {
        console.error('Failed to parse dropped node:', err);
      }
    },
    [reactFlowInstance, setNodes, setSelectedNodeId]
  );

  // Attach tool updater callback to aiAgent nodes
  const enrichedNodes = useMemo(() => {
    return nodes.map((node) => {
      if (node.type === 'aiAgentNode' || node.data?.nodeType === 'ai.agent') {
        return {
          ...node,
          data: {
            ...node.data,
            onUpdateTools: (newTools: any[]) => {
              setNodes((nds) =>
                nds.map((n) =>
                  n.id === node.id
                    ? {
                        ...n,
                        data: {
                          ...n.data,
                          tools: newTools,
                        },
                      }
                    : n
                )
              );
            },
          },
        };
      }
      return node;
    });
  }, [nodes, setNodes]);

  return (
    <div 
      className="relative w-full h-full overflow-hidden bg-fp-bg"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={enrichedNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        className="bg-fp-bg"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.5}
          color="#232638"
          className="bg-fp-bg"
        />
        <Controls position="bottom-left" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => {
            if (n.type === 'aiAgentNode') return '#10B981';
            if (n.type === 'triggerNode') return '#06B6D4';
            if (n.type === 'conditionNode') return '#F59E0B';
            return '#7C3AED';
          }}
          maskColor="rgba(11, 12, 16, 0.85)"
        />
      </ReactFlow>

      {/* Docked Floating Drawers */}
      <div className="absolute bottom-6 left-6 z-20 pointer-events-auto">
        <AiChatDrawer
          currentWorkflow={currentWorkflow}
          onApplyWorkflowDraft={onApplyWorkflowDraft}
        />
      </div>

      <div className="absolute bottom-6 right-6 z-20 pointer-events-auto">
        <LiveLogsDrawer
          logs={executionLogs}
          executionOrder={executionOrder}
          status={executionStatus}
          durationMs={executionDurationMs}
        />
      </div>
    </div>
  );
};

export const WorkflowEditor: React.FC<WorkflowEditorProps> = (props) => {
  return (
    <ReactFlowProvider>
      <WorkflowEditorInner {...props} />
    </ReactFlowProvider>
  );
};
