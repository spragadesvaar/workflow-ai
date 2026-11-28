import React, { useState } from 'react';
import { 
  Share2, 
  Save, 
  MoreHorizontal, 
  Play, 
  CheckCircle2, 
  Loader2, 
  GitBranch, 
  ChevronDown, 
  Copy, 
  Trash2, 
  Download, 
  Sparkles, 
  Wrench, 
  Check
} from 'lucide-react';
import { ShareModal } from './ShareModal.js';

interface TopBarProps {
  workflowName: string;
  setWorkflowName: (name: string) => void;
  activeTab: 'editor' | 'executions' | 'test';
  setActiveTab: (tab: 'editor' | 'executions' | 'test') => void;
  isActive: boolean;
  onToggleActive: () => void;
  onSave: () => void;
  onRunTest: () => void;
  onDuplicateWorkflow?: () => void;
  onDeleteWorkflow?: () => void;
  onValidateGraph?: () => void;
  onOpenDebugger?: () => void;
  onOpenOptimizer?: () => void;
  onExportWorkflow?: () => void;
  allWorkflows?: any[];
  onSelectWorkflow?: (workflow: any) => void;
  currentWorkflow?: any;
  isSaving: boolean;
  isRunning: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  workflowName,
  setWorkflowName,
  activeTab,
  setActiveTab,
  isActive,
  onToggleActive,
  onSave,
  onRunTest,
  onDuplicateWorkflow,
  onDeleteWorkflow,
  onValidateGraph,
  onOpenDebugger,
  onOpenOptimizer,
  onExportWorkflow,
  allWorkflows = [],
  onSelectWorkflow,
  currentWorkflow,
  isSaving,
  isRunning,
}) => {
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isWfDropdownOpen, setIsWfDropdownOpen] = useState(false);

  return (
    <>
      <header className="h-16 bg-fp-surface border-b border-fp-border px-6 flex items-center justify-between shrink-0 select-none z-20">
        {/* Left Breadcrumb & Workflow Switcher */}
        <div className="flex items-center gap-2 text-sm text-fp-text-muted relative">
          <GitBranch className="w-4 h-4 text-fp-text-subtle" />
          <span className="hover:text-fp-text cursor-pointer">Workflows</span>
          <span>/</span>
          <span className="hover:text-fp-text cursor-pointer">AI bots</span>
          <span>/</span>

          <div className="relative">
            <div className="flex items-center">
              <input
                type="text"
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                className="bg-fp-card border border-transparent hover:border-fp-border focus:border-fp-purple-light focus:outline-none px-2.5 py-1 rounded-l-lg text-white font-medium text-xs max-w-[180px] transition-all"
              />
              {allWorkflows.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsWfDropdownOpen(!isWfDropdownOpen)}
                  className="bg-fp-card border-l border-fp-border/60 hover:bg-fp-surface-hover px-1.5 py-1.5 rounded-r-lg text-fp-text-muted hover:text-white transition-colors"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Workflow Quick Switcher Dropdown */}
            {isWfDropdownOpen && (
              <div className="absolute left-0 top-full mt-1.5 w-60 bg-fp-surface border border-fp-border rounded-xl shadow-2xl p-1.5 space-y-1 z-50">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-fp-text-subtle">
                  Switch Workflow
                </div>
                {allWorkflows.map((wf) => (
                  <button
                    key={wf._id || wf.id}
                    type="button"
                    onClick={() => {
                      if (onSelectWorkflow) onSelectWorkflow(wf);
                      setIsWfDropdownOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                      wf.name === workflowName
                        ? 'bg-fp-card text-fp-purple-light'
                        : 'text-fp-text hover:bg-fp-card'
                    }`}
                  >
                    <span className="truncate">{wf.name}</span>
                    <span className="text-[9px] font-mono text-fp-text-subtle">v{wf.version || 1}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center Tabs: Editor / Executions / Test */}
        <div className="flex items-center p-1 rounded-xl bg-fp-card border border-fp-border/70">
          <button
            onClick={() => setActiveTab('editor')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'editor'
                ? 'bg-fp-purple text-white shadow-sm'
                : 'text-fp-text-muted hover:text-white'
            }`}
          >
            Editor
          </button>
          <button
            onClick={() => setActiveTab('executions')}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'executions'
                ? 'bg-fp-purple text-white shadow-sm'
                : 'text-fp-text-muted hover:text-white'
            }`}
          >
            Executions
          </button>
          <button
            onClick={() => {
              setActiveTab('test');
              onRunTest();
            }}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'test'
                ? 'bg-fp-purple text-white shadow-sm'
                : 'text-fp-text-muted hover:text-white'
            }`}
          >
            Test
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {/* Active Toggle Switch */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div className="relative">
              <input
                type="checkbox"
                checked={isActive}
                onChange={onToggleActive}
                className="sr-only"
              />
              <div
                className={`w-10 h-5 rounded-full transition-colors ${
                  isActive ? 'bg-fp-emerald' : 'bg-fp-card-secondary'
                } border border-fp-border`}
              />
              <div
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
            <span className="text-xs font-medium text-fp-text">Active</span>
          </label>

          {/* Run Test Button */}
          <button
            onClick={onRunTest}
            disabled={isRunning}
            className="px-3 py-1.5 rounded-xl bg-fp-card border border-fp-border hover:border-fp-border-light text-fp-text hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 text-fp-purple-light animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 text-fp-cyan fill-fp-cyan" />
            )}
            <span>{isRunning ? 'Running...' : 'Run Test'}</span>
          </button>

          {/* Share Button */}
          <button
            type="button"
            onClick={() => setIsShareOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-fp-card border border-fp-border hover:bg-fp-surface-hover text-fp-text hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>

          {/* Save Button */}
          <button
            onClick={onSave}
            disabled={isSaving}
            className="px-4 py-1.5 rounded-xl bg-fp-purple hover:bg-fp-purple-light text-white text-xs font-medium shadow-glow-purple flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSaving ? 'Saving...' : 'Save'}</span>
          </button>

          {/* More Options Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1.5 rounded-xl bg-fp-card border border-fp-border hover:bg-fp-surface-hover text-fp-text-muted hover:text-white transition-all"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-52 bg-fp-surface border border-fp-border rounded-2xl shadow-2xl p-1.5 space-y-1 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onOpenOptimizer) onOpenOptimizer();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-fp-card flex items-center gap-2.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-fp-purple-light" />
                  <span>AI Workflow Optimizer</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onOpenDebugger) onOpenDebugger();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-fp-card flex items-center gap-2.5 transition-colors"
                >
                  <Wrench className="w-3.5 h-3.5 text-cyan-400" />
                  <span>AI Workflow Debugger</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onValidateGraph) onValidateGraph();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-fp-card flex items-center gap-2.5 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Validate Graph</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onDuplicateWorkflow) onDuplicateWorkflow();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-fp-card flex items-center gap-2.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Duplicate Workflow</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onExportWorkflow) onExportWorkflow();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-fp-card flex items-center gap-2.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-blue-400" />
                  <span>Export as JSON</span>
                </button>

                <div className="border-t border-fp-border/60 my-1" />

                <button
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    if (onDeleteWorkflow) onDeleteWorkflow();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Workflow</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Share & Inbound Webhook Modal */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        workflow={currentWorkflow}
      />
    </>
  );
};
