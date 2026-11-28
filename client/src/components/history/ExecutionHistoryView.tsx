import React, { useEffect, useState } from 'react';
import { History, CheckCircle2, AlertCircle, Clock, Loader2, RefreshCw, X, Copy, Check, Search } from 'lucide-react';
import { api } from '../../services/api.js';

export const ExecutionHistoryView: React.FC = () => {
  const [executions, setExecutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExecution, setSelectedExecution] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');

  const fetchExecutions = async () => {
    setLoading(true);
    try {
      const res = await api.getExecutions();
      setExecutions(res.data);
    } catch (err) {
      console.error('Failed to load executions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, []);

  const handleCopy = (data: any) => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const filteredExecutions = executions.filter((exec) => {
    const matchesSearch = (exec.workflowName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exec._id || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || exec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-1 h-full overflow-y-auto bg-fp-bg p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <History className="w-6 h-6 text-fp-purple-light" />
            <span>Execution History & Audit Log</span>
          </h1>
          <p className="text-xs text-fp-text-muted mt-1">
            Real-time audit records of all workflow triggers, conditions, actions, and test runs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-fp-text-subtle absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or ID..."
              className="bg-fp-surface border border-fp-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light"
            />
          </div>

          {/* Status Filter */}
          <div className="flex rounded-xl bg-fp-surface p-0.5 border border-fp-border">
            {(['ALL', 'SUCCESS', 'FAILED'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1 rounded-lg text-[10px] font-semibold transition-all ${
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
            onClick={fetchExecutions}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-xl bg-fp-surface border border-fp-border hover:bg-fp-surface-hover text-white text-xs font-medium flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Executions Table */}
      <div className="rounded-2xl bg-fp-surface border border-fp-border overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-7 h-7 text-fp-purple-light animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-fp-card text-fp-text-subtle font-semibold border-b border-fp-border/40 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-5">Execution ID</th>
                  <th className="py-3 px-5">Workflow Name</th>
                  <th className="py-3 px-5">Trigger Type</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Started At</th>
                  <th className="py-3 px-5">Duration</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fp-border/40">
                {filteredExecutions.length > 0 ? (
                  filteredExecutions.map((exec) => (
                    <tr key={exec._id} className="hover:bg-fp-surface-hover transition-colors">
                      <td className="py-3.5 px-5 font-mono text-[11px] text-fp-purple-light">
                        {exec._id.substring(0, 10)}...
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-white">
                        {exec.workflowName}
                        <span className="ml-2 text-[10px] text-fp-text-subtle font-mono">v{exec.workflowVersion}</span>
                      </td>
                      <td className="py-3.5 px-5 text-fp-text-muted">{exec.triggerType}</td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            exec.status === 'SUCCESS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}
                        >
                          {exec.status === 'SUCCESS' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <AlertCircle className="w-3 h-3" />
                          )}
                          {exec.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-fp-text-muted">
                        {new Date(exec.startedAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 font-mono text-fp-text-muted">
                        {exec.durationMs || 0}ms
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => setSelectedExecution(exec)}
                          className="px-3 py-1 rounded-lg bg-fp-card hover:bg-fp-card-secondary border border-fp-border text-white text-[11px] font-medium transition-colors"
                        >
                          View Logs
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-fp-text-muted">
                      No matching executions recorded.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedExecution && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="w-full max-w-3xl bg-fp-surface border border-fp-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-fp-border/60 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Execution: {selectedExecution.workflowName}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-fp-card text-emerald-400 border border-emerald-500/30">
                    {selectedExecution.status}
                  </span>
                </h3>
                <div className="text-[11px] text-fp-text-muted mt-0.5">
                  ID: {selectedExecution._id} | Duration: {selectedExecution.durationMs}ms
                </div>
              </div>
              <button
                onClick={() => setSelectedExecution(null)}
                className="p-1 rounded-lg text-fp-text-muted hover:text-white hover:bg-fp-card transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <div>
                <div className="text-xs font-semibold text-white mb-2">Node Execution Sequence</div>
                <div className="space-y-2">
                  {Object.entries(selectedExecution.nodeLogs || {}).map(([nodeId, log]: [string, any]) => (
                    <div key={nodeId} className="p-3 rounded-xl bg-fp-card border border-fp-border/70 text-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-white">{log.nodeName || nodeId}</span>
                        <span className="text-[10px] font-mono text-emerald-400">{log.status} ({log.durationMs}ms)</span>
                      </div>
                      {log.output && (
                        <pre className="text-[10px] font-mono text-fp-text-muted bg-fp-bg p-2 rounded-lg mt-2 overflow-x-auto">
                          {JSON.stringify(log.output, null, 2)}
                        </pre>
                      )}
                      {log.error && (
                        <div className="text-rose-400 text-[11px] mt-1 font-mono">
                          Error: {log.error}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-white">Final Output Payload</span>
                  <button
                    onClick={() => handleCopy(selectedExecution.finalOutput)}
                    className="p-1 rounded text-fp-text-muted hover:text-white"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-fp-card border border-fp-border text-emerald-400 text-xs font-mono overflow-x-auto">
                  {JSON.stringify(selectedExecution.finalOutput || {}, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
