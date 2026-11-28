import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, Loader2, Copy, Check, Terminal, AlertCircle } from 'lucide-react';

interface LiveLogsDrawerProps {
  logs: Record<string, any>;
  executionOrder: string[];
  status: 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  durationMs?: number;
}

export const LiveLogsDrawer: React.FC<LiveLogsDrawerProps> = ({
  logs,
  executionOrder,
  status,
  durationMs,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Default to the last executed node or active node
  const activeNodeId = selectedNodeId || (executionOrder.length > 0 ? executionOrder[executionOrder.length - 1] : null);
  const activeLog = activeNodeId && logs[activeNodeId] ? logs[activeNodeId] : null;

  const displayPayload = activeLog?.output || {
    sentiment: 'positive',
    score: 0.982,
    summary: 'User highly satisfied with speed.',
    tags: ['shipping', 'quality'],
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(displayPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = () => {
    switch (status) {
      case 'RUNNING':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            status: running v3.2.1
          </span>
        );
      case 'SUCCESS':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            ✓ status: success {durationMs ? `(${durationMs}ms)` : ''}
          </span>
        );
      case 'FAILED':
        return (
          <span className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
            ✕ status: failed
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-fp-card text-fp-text-muted border border-fp-border">
            status: idle
          </span>
        );
    }
  };

  return (
    <div className="w-[520px] rounded-2xl bg-fp-surface/95 backdrop-blur-md border border-fp-border/80 shadow-2xl overflow-hidden transition-all duration-300">
      {/* Header */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-3 bg-fp-card/80 border-b border-fp-border/50 flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-white">Live execution logs</span>
        </div>
        <div className="flex items-center gap-3">
          {getStatusBadge()}
          <button className="text-fp-text-muted hover:text-white transition-colors">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Content */}
      {isOpen && (
        <div className="p-4 grid grid-cols-5 gap-3 h-[280px]">
          {/* Left: Step Checklist (2 cols) */}
          <div className="col-span-2 space-y-2 border-r border-fp-border/50 pr-3 overflow-y-auto">
            {executionOrder.length === 0 ? (
              // Default simulated steps from mockup
              <>
                <button
                  type="button"
                  className="w-full text-left px-3 py-2 rounded-xl bg-fp-card border border-emerald-500/40 text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>TRIGGER</span>
                </button>
                <button
                  type="button"
                  className="w-full text-left px-3 py-2 rounded-xl bg-fp-card border border-emerald-500/40 text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>AI AGENT</span>
                </button>
                <button
                  type="button"
                  className="w-full text-left px-3 py-2 rounded-xl bg-fp-card border border-emerald-500/40 text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-2 animate-pulse"
                >
                  <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                  <span>NOTIFY ADMIN</span>
                </button>
              </>
            ) : (
              executionOrder.map((nodeId) => {
                const log = logs[nodeId];
                const isSelected = selectedNodeId === nodeId || (!selectedNodeId && nodeId === activeNodeId);
                return (
                  <button
                    key={nodeId}
                    type="button"
                    onClick={() => setSelectedNodeId(nodeId)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-semibold uppercase tracking-wider flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-fp-card-secondary border-fp-purple-light text-white'
                        : 'bg-fp-card border-fp-border/60 text-fp-text hover:border-fp-border-light'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {log?.status === 'SUCCESS' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      {log?.status === 'RUNNING' && <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin shrink-0" />}
                      {log?.status === 'FAILED' && <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                      <span className="truncate">{log?.nodeName || nodeId}</span>
                    </div>
                    {log?.durationMs !== undefined && (
                      <span className="text-[9px] font-mono text-fp-text-subtle">{log.durationMs}ms</span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Right: JSON Inspector (3 cols) */}
          <div className="col-span-3 flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono text-fp-text-muted truncate">
                Processing node: {activeLog?.nodeName || 'Notify Customer'}
              </span>
              <button
                onClick={handleCopy}
                title="Copy JSON"
                className="p-1 rounded text-fp-text-muted hover:text-white hover:bg-fp-card transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex-1 bg-fp-card/90 border border-fp-border/70 rounded-xl p-3 overflow-y-auto font-mono text-[11px] text-fp-text-muted leading-relaxed">
              <pre className="text-emerald-400 whitespace-pre-wrap">
                {JSON.stringify(displayPayload, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
