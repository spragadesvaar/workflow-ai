import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Sparkles, Database, Search, Calculator, MessageSquare, Plus, CheckCircle2, Loader2 } from 'lucide-react';

export const AiAgentNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const label = (data as any)?.label || 'AI Agent';
  const description = (data as any)?.description || 'AI orchestration node';
  const tools = (data as any)?.tools || [
    { id: '1', name: 'Tool #1: CRM lookup', type: 'crm' },
    { id: '2', name: 'Tool #2: Web search', type: 'search' },
    { id: '3', name: 'Tool #3: Calculator', type: 'calc' },
    { id: '4', name: 'Tool #4: Chat history', type: 'chat' },
  ];
  const status = (data as any)?.status;

  const getToolIcon = (type: string) => {
    switch (type) {
      case 'crm':
        return <Database className="w-3.5 h-3.5 text-blue-400" />;
      case 'search':
        return <Search className="w-3.5 h-3.5 text-amber-400" />;
      case 'calc':
        return <Calculator className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
    }
  };

  return (
    <div
      className={`min-w-[260px] rounded-2xl bg-fp-surface/95 backdrop-blur-md border-2 transition-all duration-200 p-4 shadow-2xl ${
        selected
          ? 'border-emerald-400 ring-4 ring-emerald-500/20 shadow-glow-emerald'
          : 'border-emerald-600/70 hover:border-emerald-500 shadow-glow-emerald/50'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-emerald-400 !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
      />

      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div>
            <div className="text-sm font-semibold text-fp-text flex items-center gap-2">
              {label}
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                Main
              </span>
            </div>
            <div className="text-[11px] text-fp-text-muted">{description}</div>
          </div>
        </div>

        <div>
          {status === 'RUNNING' && <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />}
          {status === 'SUCCESS' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        </div>
      </div>

      {/* Tools Section */}
      <div className="mt-3 pt-3 border-t border-fp-border/60">
        <div className="text-[10px] font-semibold tracking-wider uppercase text-fp-text-subtle mb-2">
          AI Agent Tools
        </div>

        <div className="space-y-1.5">
          {tools.map((tool: any, idx: number) => (
            <div
              key={tool.id || idx}
              className="group flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-fp-card/90 border border-fp-border/70 text-xs text-fp-text"
            >
              <div className="flex items-center gap-2 truncate">
                {getToolIcon(tool.type)}
                <span className="truncate">{tool.name}</span>
              </div>
              <button
                type="button"
                title="Remove tool"
                onClick={(e) => {
                  e.stopPropagation();
                  const newTools = tools.filter((_: any, i: number) => i !== idx);
                  if ((data as any)?.onUpdateTools) {
                    (data as any).onUpdateTools(newTools);
                  }
                }}
                className="opacity-0 group-hover:opacity-100 text-fp-text-subtle hover:text-rose-400 p-0.5"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            const sampleTools = [
              { name: `Tool #${tools.length + 1}: Vector search`, type: 'search' },
              { name: `Tool #${tools.length + 1}: SQL Query`, type: 'crm' },
              { name: `Tool #${tools.length + 1}: Code Sandbox`, type: 'calc' },
              { name: `Tool #${tools.length + 1}: Slack Notifier`, type: 'chat' },
            ];
            const nextTool = sampleTools[tools.length % sampleTools.length];
            const updated = [...tools, { id: `tool_${Date.now()}`, ...nextTool }];
            if ((data as any)?.onUpdateTools) {
              (data as any).onUpdateTools(updated);
            }
          }}
          className="w-full mt-2 py-1.5 border border-dashed border-fp-border hover:border-fp-border-light rounded-lg text-[11px] font-medium text-fp-text-muted hover:text-fp-text flex items-center justify-center gap-1.5 transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>Add tool</span>
        </button>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-emerald-400 !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
      />
    </div>
  );
});

AiAgentNode.displayName = 'AiAgentNode';
