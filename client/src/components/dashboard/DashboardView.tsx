import React, { useEffect, useState } from 'react';
import { 
  Layers, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  ArrowUpRight, 
  Plus, 
  Clock, 
  Activity, 
  Send, 
  Loader2,
  Search,
  Filter
} from 'lucide-react';
import { api } from '../../services/api.js';

interface DashboardViewProps {
  onOpenWorkflow: (workflowId?: string) => void;
  onGenerateFromPrompt: (prompt: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenWorkflow,
  onGenerateFromPrompt,
}) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.getDashboardStats();
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    try {
      await onGenerateFromPrompt(prompt);
    } finally {
      setGenerating(false);
    }
  };

  const filteredActivity = (stats?.recentActivity || []).filter((act: any) => {
    const matchesSearch = (act.workflowName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || act.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex-1 h-full flex items-center justify-center bg-fp-bg">
        <Loader2 className="w-8 h-8 text-fp-purple-light animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 h-full overflow-y-auto bg-fp-bg p-8 space-y-8">
      {/* Top Welcome & AI Prompt Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-fp-surface via-fp-card to-fp-surface border border-fp-border p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-fp-purple/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-2xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fp-purple/20 border border-fp-purple/30 text-xs font-semibold text-fp-purple-light">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Assisted Workflow Engineering</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            Describe it. Build it. Automate it.
          </h1>
          <p className="text-sm text-fp-text-muted leading-relaxed">
            Enter an automation concept in natural language. FlowPilot AI will construct a validated, multi-node execution pipeline ready for visual editing and activation.
          </p>

          <form onSubmit={handleGenerate} className="flex items-center gap-3 pt-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. When a contact form is submitted, evaluate sentiment with AI, save to CRM, and notify team"
                className="w-full bg-fp-bg/80 border border-fp-border rounded-2xl px-4 py-3.5 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-all shadow-inner"
              />
            </div>
            <button
              type="submit"
              disabled={generating || !prompt.trim()}
              className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-fp-purple-dark via-fp-purple to-fp-purple-light hover:brightness-110 text-white font-medium text-xs shadow-glow-purple flex items-center gap-2 transition-all disabled:opacity-50 shrink-0"
            >
              {generating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{generating ? 'Building...' : 'Generate Automation'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-4 gap-5">
        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-3">
          <div className="flex items-center justify-between text-fp-text-muted">
            <span className="text-xs font-medium">Total Workflows</span>
            <Layers className="w-4 h-4 text-fp-purple-light" />
          </div>
          <div className="text-3xl font-bold text-white">{stats?.totalWorkflows || 0}</div>
          <div className="text-[11px] text-fp-text-muted">
            <span className="text-emerald-400 font-semibold">{stats?.activeWorkflows || 0} active</span> across workspaces
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-3">
          <div className="flex items-center justify-between text-fp-text-muted">
            <span className="text-xs font-medium">Total Executions</span>
            <Activity className="w-4 h-4 text-fp-cyan" />
          </div>
          <div className="text-3xl font-bold text-white">{stats?.totalExecutions || 0}</div>
          <div className="text-[11px] text-fp-text-muted">Recorded runs in database</div>
        </div>

        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-3">
          <div className="flex items-center justify-between text-fp-text-muted">
            <span className="text-xs font-medium">Success Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats?.successRate || 100}%</div>
          <div className="text-[11px] text-fp-text-muted">
            <span className="text-emerald-400 font-semibold">{stats?.successfulExecutions || 0} successful</span> runs
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-3">
          <div className="flex items-center justify-between text-fp-text-muted">
            <span className="text-xs font-medium">Failed Executions</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-bold text-white">{stats?.failedExecutions || 0}</div>
          <div className="text-[11px] text-fp-text-muted">Requires error inspection</div>
        </div>
      </div>

      {/* Recent Workflow Activity Table with Search & Filter */}
      <div className="rounded-2xl bg-fp-surface border border-fp-border overflow-hidden">
        <div className="p-5 border-b border-fp-border/60 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-white">Recent Workflow Executions</h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-fp-card text-fp-text-subtle font-mono border border-fp-border">
              {filteredActivity.length} runs
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-fp-text-subtle absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search workflow..."
                className="bg-fp-card border border-fp-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex rounded-xl bg-fp-card p-0.5 border border-fp-border">
              {(['ALL', 'SUCCESS', 'FAILED'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all ${
                    statusFilter === filter
                      ? 'bg-fp-purple text-white'
                      : 'text-fp-text-muted hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            <button
              onClick={() => onOpenWorkflow()}
              className="text-xs text-fp-purple-light hover:underline flex items-center gap-1 font-medium shrink-0 ml-2"
            >
              <span>Open Canvas Editor</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-fp-card text-fp-text-subtle font-semibold border-b border-fp-border/40 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-5">Workflow Name</th>
                <th className="py-3 px-5">Trigger Type</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5">Started At</th>
                <th className="py-3 px-5">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fp-border/40">
              {filteredActivity.length > 0 ? (
                filteredActivity.map((act: any) => (
                  <tr key={act.id} className="hover:bg-fp-surface-hover transition-colors">
                    <td className="py-3.5 px-5 font-medium text-white">{act.workflowName}</td>
                    <td className="py-3.5 px-5 text-fp-text-muted">{act.triggerType}</td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          act.status === 'SUCCESS'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {act.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-fp-text-muted">
                      {new Date(act.startedAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-fp-text-muted">
                      {act.durationMs}ms
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-fp-text-muted">
                    No matching execution records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
