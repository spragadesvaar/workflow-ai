import React, { useState } from 'react';
import { 
  Boxes, 
  Layers, 
  History, 
  Cpu, 
  Settings, 
  Plus, 
  ChevronDown, 
  LogOut, 
  Sparkles,
  LayoutDashboard,
  Search,
  Trash2,
  FileCode
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

interface SidebarProps {
  currentView: 'dashboard' | 'editor' | 'history' | 'models' | 'settings';
  setCurrentView: (view: 'dashboard' | 'editor' | 'history' | 'models' | 'settings') => void;
  onNewWorkflow: () => void;
  onOpenNodeLibrary: () => void;
  workflows?: any[];
  currentWorkflowId?: string | null;
  onSelectWorkflow?: (workflow: any) => void;
  onDeleteWorkflow?: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  setCurrentView,
  onNewWorkflow,
  onOpenNodeLibrary,
  workflows = [],
  currentWorkflowId,
  onSelectWorkflow,
  onDeleteWorkflow,
}) => {
  const { user, logout } = useAuth();
  const [workflowsOpen, setWorkflowsOpen] = useState(true);
  const [searchWf, setSearchWf] = useState('');

  const filteredWorkflows = workflows.filter((w) =>
    (w.name || '').toLowerCase().includes(searchWf.toLowerCase())
  );

  return (
    <aside className="w-64 h-screen bg-fp-surface border-r border-fp-border flex flex-col justify-between select-none shrink-0 z-30">
      {/* Top Branding */}
      <div className="flex flex-col flex-1 min-h-0">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-fp-border/60 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fp-purple-dark to-fp-purple-light flex items-center justify-center shadow-glow-purple">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
              FlowPilot <span className="text-[10px] px-1.5 py-0.5 rounded bg-fp-purple/20 text-fp-purple-light font-semibold border border-fp-purple/30">AI</span>
            </div>
            <div className="text-[10px] text-fp-text-muted">Workflow Automation</div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="p-3 space-y-1 overflow-y-auto flex-1">
          {/* Dashboard */}
          <button
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              currentView === 'dashboard'
                ? 'bg-fp-card text-white border border-fp-border shadow-sm'
                : 'text-fp-text-muted hover:text-fp-text hover:bg-fp-surface-hover'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-fp-purple-light" />
            <span>Dashboard</span>
          </button>

          {/* Workflows Accordion & List */}
          <div>
            <button
              onClick={() => {
                setCurrentView('editor');
                setWorkflowsOpen(!workflowsOpen);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                currentView === 'editor'
                  ? 'bg-fp-card text-white border border-fp-border shadow-sm'
                  : 'text-fp-text-muted hover:text-fp-text hover:bg-fp-surface-hover'
              }`}
            >
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-fp-purple-light" />
                <span>Workflows</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-fp-card-secondary text-fp-text-subtle font-mono">
                  {workflows.length}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${workflowsOpen ? 'rotate-180' : ''}`} />
            </button>

            {workflowsOpen && (
              <div className="mt-1 pl-3 pr-1 py-1 space-y-1">
                {workflows.length > 3 && (
                  <div className="relative my-1">
                    <Search className="w-3 h-3 text-fp-text-subtle absolute left-2 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchWf}
                      onChange={(e) => setSearchWf(e.target.value)}
                      placeholder="Filter workflows..."
                      className="w-full bg-fp-card/60 border border-fp-border/70 rounded-lg pl-6 pr-2 py-1 text-[11px] text-white placeholder-fp-text-subtle focus:outline-none"
                    />
                  </div>
                )}

                <div className="max-h-40 overflow-y-auto space-y-0.5 pr-1">
                  {filteredWorkflows.map((wf) => {
                    const isSelected = (wf._id || wf.id) === currentWorkflowId;
                    return (
                      <div
                        key={wf._id || wf.id}
                        className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-fp-purple/20 text-white font-medium border border-fp-purple/30'
                            : 'text-fp-text-muted hover:text-fp-text hover:bg-fp-card/50'
                        }`}
                        onClick={() => {
                          if (onSelectWorkflow) onSelectWorkflow(wf);
                          setCurrentView('editor');
                        }}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${wf.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-fp-text-subtle'}`} />
                          <span className="truncate text-[11px]">{wf.name}</span>
                        </div>

                        {onDeleteWorkflow && (
                          <button
                            type="button"
                            title="Delete workflow"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Delete workflow "${wf.name}"?`)) {
                                onDeleteWorkflow(wf._id || wf.id);
                              }
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-fp-text-subtle hover:text-rose-400 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Node Library */}
          <button
            onClick={onOpenNodeLibrary}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-fp-text-muted hover:text-fp-text hover:bg-fp-surface-hover transition-all"
          >
            <Boxes className="w-4 h-4" />
            <span>Node library</span>
          </button>

          {/* History */}
          <button
            onClick={() => setCurrentView('history')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              currentView === 'history'
                ? 'bg-fp-card text-white border border-fp-border shadow-sm'
                : 'text-fp-text-muted hover:text-fp-text hover:bg-fp-surface-hover'
            }`}
          >
            <History className="w-4 h-4" />
            <span>History</span>
          </button>

          {/* Models */}
          <button
            onClick={() => setCurrentView('models')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              currentView === 'models'
                ? 'bg-fp-card text-white border border-fp-border shadow-sm'
                : 'text-fp-text-muted hover:text-fp-text hover:bg-fp-surface-hover'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Models & AI</span>
          </button>

          {/* Settings */}
          <button
            onClick={() => setCurrentView('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              currentView === 'settings'
                ? 'bg-fp-card text-white border border-fp-border shadow-sm'
                : 'text-fp-text-muted hover:text-fp-text hover:bg-fp-surface-hover'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </nav>
      </div>

      {/* Bottom Profile & New Workflow Button */}
      <div className="p-4 border-t border-fp-border/60 space-y-3 shrink-0">
        {/* User Card */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-fp-card/60 border border-fp-border/40">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80'}
              alt={user?.name || 'User'}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-fp-purple/40"
            />
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-white truncate">{user?.name || 'Alex Rivera'}</div>
              <div className="text-[10px] text-fp-text-muted truncate">{user?.email || 'alex@aistudio.io'}</div>
            </div>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="p-1.5 rounded-lg text-fp-text-muted hover:text-fp-rose hover:bg-fp-surface transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Primary Action Button: + New workflow */}
        <button
          onClick={onNewWorkflow}
          className="w-full py-2.5 px-4 rounded-xl font-medium text-xs text-white bg-gradient-to-r from-fp-purple-dark via-fp-purple to-fp-purple-light hover:brightness-110 shadow-glow-purple flex items-center justify-center gap-2 transition-all transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New workflow</span>
        </button>
      </div>
    </aside>
  );
};
