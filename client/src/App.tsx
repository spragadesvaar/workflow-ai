import React, { useState, useEffect } from 'react';
import { Node, Edge } from '@xyflow/react';
import { Sidebar } from './components/layout/Sidebar.js';
import { TopBar } from './components/layout/TopBar.js';
import { WorkflowEditor } from './components/editor/WorkflowEditor.js';
import { PropertiesPanel } from './components/editor/PropertiesPanel.js';
import { NodeLibraryModal } from './components/editor/NodeLibraryModal.js';
import { DashboardView } from './components/dashboard/DashboardView.js';
import { ExecutionHistoryView } from './components/history/ExecutionHistoryView.js';
import { ModelsView } from './components/models/ModelsView.js';
import { SettingsView } from './components/settings/SettingsView.js';
import { AuthModal } from './components/auth/AuthModal.js';
import { useAuth } from './context/AuthContext.js';
import { api } from './services/api.js';

export function App() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'editor' | 'history' | 'models' | 'settings'>('editor');
  const [activeTab, setActiveTab] = useState<'editor' | 'executions' | 'test'>('editor');

  // Multi-workflow state
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  const [workflowName, setWorkflowName] = useState('Client bot');
  const [workflowStatus, setWorkflowStatus] = useState<'ACTIVE' | 'DRAFT' | 'PAUSED'>('ACTIVE');
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Modals & Drawers
  const [isNodeLibraryOpen, setIsNodeLibraryOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  // Execution Logs State
  const [executionLogs, setExecutionLogs] = useState<Record<string, any>>({});
  const [executionOrder, setExecutionOrder] = useState<string[]>([]);
  const [executionStatus, setExecutionStatus] = useState<'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED'>('IDLE');
  const [executionDurationMs, setExecutionDurationMs] = useState<number | undefined>(undefined);

  // Fetch all user workflows
  const fetchWorkflows = async () => {
    try {
      const res = await api.getWorkflows();
      const list = res.data || [];
      setWorkflows(list);
      return list;
    } catch (err) {
      console.warn('Could not fetch existing workflows:', err);
      return [];
    }
  };

  // Load initial workflow on user login
  useEffect(() => {
    const loadInitialWorkflow = async () => {
      const list = await fetchWorkflows();
      if (list.length > 0 && !workflowId) {
        const wf = list[0];
        loadWorkflowIntoState(wf);
      }
    };

    if (user) {
      loadInitialWorkflow();
    }
  }, [user]);

  const loadWorkflowIntoState = (wf: any) => {
    setWorkflowId(wf._id || wf.id);
    setWorkflowName(wf.name);
    setWorkflowStatus(wf.status || 'ACTIVE');
    setNodes(wf.nodes || []);
    setEdges(wf.edges || []);
    setSelectedNodeId(null);
  };

  // Selected Node lookup
  const selectedNode = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) || null : null;

  // Update node data from Properties panel
  const handleUpdateNode = (id: string, updatedData: any) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === id ? { ...n, data: updatedData } : n))
    );
  };

  // Delete node
  const handleDeleteNode = (id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setSelectedNodeId(null);
  };

  // Add node from library
  const handleAddNode = (nodeType: string, label: string) => {
    const id = `node_${Date.now()}`;
    let flowNodeType = 'actionNode';
    if (nodeType.startsWith('trigger.')) flowNodeType = 'triggerNode';
    else if (nodeType === 'ai.agent') flowNodeType = 'aiAgentNode';
    else if (nodeType === 'logic.condition') flowNodeType = 'conditionNode';

    const newNode: Node = {
      id,
      type: flowNodeType,
      position: { x: 300 + Math.random() * 80, y: 200 + Math.random() * 80 },
      data: {
        label,
        nodeType,
        description: `Configured as ${label}`,
        config: {},
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(id);
  };

  // Apply workflow draft from AI Assistant
  const handleApplyWorkflowDraft = (draft: any) => {
    if (draft.name) setWorkflowName(draft.name);
    if (draft.nodes) setNodes(draft.nodes);
    if (draft.edges) setEdges(draft.edges);
  };

  // Save workflow
  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (workflowId) {
        const res = await api.updateWorkflow(workflowId, {
          name: workflowName,
          status: workflowStatus,
          nodes,
          edges,
        });
        await fetchWorkflows();
      } else {
        const res = await api.createWorkflow({
          name: workflowName,
          status: workflowStatus,
          nodes,
          edges,
        });
        setWorkflowId(res.data._id);
        await fetchWorkflows();
      }
    } catch (err: any) {
      alert(`Save failed: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Duplicate workflow
  const handleDuplicate = async () => {
    if (!workflowId) return;
    try {
      const res = await api.duplicateWorkflow(workflowId);
      await fetchWorkflows();
      loadWorkflowIntoState(res.data);
      alert(`Duplicated as "${res.data.name}"`);
    } catch (err: any) {
      alert(`Duplication failed: ${err.message}`);
    }
  };

  // Delete workflow
  const handleDeleteWorkflow = async (idToDelete?: string) => {
    const targetId = idToDelete || workflowId;
    if (!targetId) return;
    try {
      await api.deleteWorkflow(targetId);
      const updatedList = await fetchWorkflows();
      if (updatedList.length > 0) {
        loadWorkflowIntoState(updatedList[0]);
      } else {
        handleNewWorkflow();
      }
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    }
  };

  // Validate graph
  const handleValidateGraph = async () => {
    try {
      const res = await api.validateWorkflow({ nodes, edges });
      if (res.data.valid) {
        alert('Validation Successful! Graph is a valid acyclic DAG with proper triggers and connections.');
      } else {
        alert(`Validation Warnings:\n${res.data.errors.join('\n')}`);
      }
    } catch (err: any) {
      alert(`Validation Error: ${err.message}`);
    }
  };

  // Export JSON
  const handleExportWorkflow = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(
      JSON.stringify({ name: workflowName, status: workflowStatus, nodes, edges, version: 1 }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${workflowName.toLowerCase().replace(/\s+/g, '_')}_workflow.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Run Test execution
  const handleRunTest = async () => {
    setIsRunning(true);
    setExecutionStatus('RUNNING');
    setExecutionOrder([]);
    setExecutionLogs({});

    try {
      const res = await api.executeTestRun({
        workflow: {
          id: workflowId,
          name: workflowName,
          nodes,
          edges,
        },
        initialPayload: {
          message: 'Customer requesting custom SLA terms',
          sentiment: 'positive',
          score: 0.982,
        },
      });

      setExecutionLogs(res.data.nodeLogs || {});
      setExecutionOrder(res.data.executionOrder || []);
      setExecutionDurationMs(res.data.durationMs);
      setExecutionStatus('SUCCESS');

      // Update transient status on canvas nodes for real-time visual feedback
      setNodes((prevNodes) =>
        prevNodes.map((n) => ({
          ...n,
          data: {
            ...n.data,
            status: res.data.nodeLogs?.[n.id]?.status || 'SUCCESS',
          },
        }))
      );
    } catch (err: any) {
      setExecutionStatus('FAILED');
      alert(`Execution Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  // Toggle active status
  const handleToggleActive = () => {
    const nextStatus = workflowStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    setWorkflowStatus(nextStatus);
    if (workflowId) {
      api.updateWorkflow(workflowId, { status: nextStatus }).catch(console.error);
    }
  };

  // Create clean blank workflow
  const handleNewWorkflow = () => {
    setWorkflowId(null);
    setWorkflowName('Untitled Automation');
    setWorkflowStatus('DRAFT');
    setNodes([
      {
        id: 'trigger_1',
        type: 'triggerNode',
        position: { x: 100, y: 200 },
        data: {
          label: 'Manual Trigger',
          description: 'Trigger workflow manually',
          nodeType: 'trigger.manual',
          config: {},
        },
      },
    ]);
    setEdges([]);
    setSelectedNodeId(null);
    setCurrentView('editor');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-fp-bg text-fp-text">
      {/* Left Sidebar */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onNewWorkflow={handleNewWorkflow}
        onOpenNodeLibrary={() => setIsNodeLibraryOpen(true)}
        workflows={workflows}
        currentWorkflowId={workflowId}
        onSelectWorkflow={loadWorkflowIntoState}
        onDeleteWorkflow={handleDeleteWorkflow}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar visible in editor and history tabs */}
        <TopBar
          workflowName={workflowName}
          setWorkflowName={setWorkflowName}
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab === 'executions') setCurrentView('history');
            else if (tab === 'editor') setCurrentView('editor');
          }}
          isActive={workflowStatus === 'ACTIVE'}
          onToggleActive={handleToggleActive}
          onSave={handleSave}
          onRunTest={handleRunTest}
          onDuplicateWorkflow={handleDuplicate}
          onDeleteWorkflow={() => handleDeleteWorkflow()}
          onValidateGraph={handleValidateGraph}
          onExportWorkflow={handleExportWorkflow}
          allWorkflows={workflows}
          onSelectWorkflow={loadWorkflowIntoState}
          currentWorkflow={{ name: workflowName, nodes, edges, webhookSlug: 'client-bot-webhook' }}
          isSaving={isSaving}
          isRunning={isRunning}
        />

        {/* View Switcher */}
        <div className="flex-1 flex overflow-hidden relative">
          {currentView === 'dashboard' && (
            <DashboardView
              onOpenWorkflow={() => setCurrentView('editor')}
              onGenerateFromPrompt={async (prompt) => {
                const res = await api.generateWorkflow(prompt);
                handleApplyWorkflowDraft(res.data);
                setCurrentView('editor');
              }}
            />
          )}

          {currentView === 'editor' && (
            <div className="flex-1 flex h-full overflow-hidden">
              <WorkflowEditor
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                selectedNodeId={selectedNodeId}
                setSelectedNodeId={setSelectedNodeId}
                currentWorkflow={{ name: workflowName, nodes, edges }}
                onApplyWorkflowDraft={handleApplyWorkflowDraft}
                executionLogs={executionLogs}
                executionOrder={executionOrder}
                executionStatus={executionStatus}
                executionDurationMs={executionDurationMs}
              />
              <PropertiesPanel
                selectedNode={selectedNode}
                onUpdateNode={handleUpdateNode}
                onDeleteNode={handleDeleteNode}
                onClose={() => setSelectedNodeId(null)}
              />
            </div>
          )}

          {currentView === 'history' && <ExecutionHistoryView />}

          {currentView === 'models' && <ModelsView />}

          {currentView === 'settings' && <SettingsView />}
        </div>
      </div>

      {/* Node Library Modal */}
      <NodeLibraryModal
        isOpen={isNodeLibraryOpen}
        onClose={() => setIsNodeLibraryOpen(false)}
        onAddNode={handleAddNode}
      />

      {/* Auth Modal when user logs out */}
      <AuthModal isOpen={!user} />
    </div>
  );
}
