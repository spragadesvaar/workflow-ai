import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Send, Globe, Clock, FileText, CheckCircle2 } from 'lucide-react';

export const TriggerNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const nodeType = (data as any)?.nodeType || 'trigger.webhook';
  const label = (data as any)?.label || 'Webhook Trigger';
  const description = (data as any)?.description || 'Inbound webhook event';
  const status = (data as any)?.status;

  const getIcon = () => {
    switch (nodeType) {
      case 'trigger.schedule':
        return <Clock className="w-3.5 h-3.5 text-fp-cyan" />;
      case 'trigger.form':
        return <FileText className="w-3.5 h-3.5 text-fp-cyan" />;
      default:
        return <Send className="w-3.5 h-3.5 text-fp-cyan rotate-45" />;
    }
  };

  return (
    <div
      className={`min-w-[190px] rounded-xl bg-fp-surface/90 backdrop-blur-sm border transition-all duration-200 px-4 py-3.5 shadow-lg ${
        selected
          ? 'border-fp-cyan ring-2 ring-fp-cyan/20 shadow-glow-cyan'
          : 'border-fp-border hover:border-fp-border-light'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-full bg-fp-cyan/15 flex items-center justify-center">
            {getIcon()}
          </div>
          <span className="text-[10px] font-semibold tracking-wider uppercase text-fp-cyan">
            Trigger
          </span>
        </div>
        {status === 'SUCCESS' && (
          <CheckCircle2 className="w-4 h-4 text-fp-emerald" />
        )}
      </div>

      <div className="text-sm font-semibold text-fp-text">{label}</div>
      <div className="text-[11px] text-fp-text-muted mt-0.5 line-clamp-1">{description}</div>

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-fp-cyan !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
      />
    </div>
  );
});

TriggerNode.displayName = 'TriggerNode';
