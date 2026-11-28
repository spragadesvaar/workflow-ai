import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { PlusCircle, Bell, Mail, Send, Database, Clock, ArrowRightLeft, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

export const ActionNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const nodeType = (data as any)?.nodeType || 'action.save_data';
  const label = (data as any)?.label || 'Action';
  const description = (data as any)?.description || '';
  const status = (data as any)?.status;

  const getActionBadge = () => {
    switch (nodeType) {
      case 'action.send_email':
        return {
          icon: <Mail className="w-3.5 h-3.5 text-amber-400" />,
          color: 'text-amber-400',
        };
      case 'action.http_request':
        return {
          icon: <Send className="w-3.5 h-3.5 text-sky-400" />,
          color: 'text-sky-400',
        };
      case 'action.transform_data':
        return {
          icon: <ArrowRightLeft className="w-3.5 h-3.5 text-purple-400" />,
          color: 'text-purple-400',
        };
      case 'action.delay':
        return {
          icon: <Clock className="w-3.5 h-3.5 text-yellow-400" />,
          color: 'text-yellow-400',
        };
      default:
        return {
          icon: <PlusCircle className="w-3.5 h-3.5 text-pink-400" />,
          color: 'text-pink-400',
        };
    }
  };

  const badge = getActionBadge();

  return (
    <div
      className={`min-w-[190px] rounded-xl bg-fp-surface/90 backdrop-blur-sm border transition-all duration-200 px-4 py-3.5 shadow-lg ${
        selected
          ? 'border-fp-purple-light ring-2 ring-fp-purple-light/20 shadow-glow-purple'
          : 'border-fp-border hover:border-fp-border-light'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-fp-purple-light !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
      />

      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          {badge.icon}
          <span className={`text-[10px] font-semibold tracking-wider uppercase ${badge.color}`}>
            Action
          </span>
        </div>

        <div>
          {status === 'RUNNING' && <Loader2 className="w-3.5 h-3.5 text-fp-purple-light animate-spin" />}
          {status === 'SUCCESS' && <CheckCircle2 className="w-3.5 h-3.5 text-fp-emerald" />}
          {status === 'FAILED' && <AlertCircle className="w-3.5 h-3.5 text-fp-rose" />}
        </div>
      </div>

      <div className="text-sm font-medium text-fp-text truncate">{label}</div>
      {description && (
        <div className="text-[11px] text-fp-text-muted mt-0.5 line-clamp-1">{description}</div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!bg-fp-purple-light !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
      />
    </div>
  );
});

ActionNode.displayName = 'ActionNode';
