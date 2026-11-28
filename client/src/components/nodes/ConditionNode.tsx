import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { GitFork, CheckCircle2, AlertCircle } from 'lucide-react';

export const ConditionNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const label = (data as any)?.label || 'If / Else Branch';
  const config = (data as any)?.config || {};
  const rule = config.rule || { field: 'score', operator: 'gte', value: 0.8 };
  const status = (data as any)?.status;

  return (
    <div
      className={`min-w-[210px] rounded-xl bg-fp-surface/95 backdrop-blur-sm border transition-all duration-200 px-4 py-3.5 shadow-lg relative ${
        selected
          ? 'border-amber-400 ring-2 ring-amber-400/20 shadow-lg'
          : 'border-fp-border hover:border-fp-border-light'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!bg-amber-400 !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
      />

      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <GitFork className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-[10px] font-semibold tracking-wider uppercase text-amber-400">
            Condition
          </span>
        </div>

        <div>
          {status === 'SUCCESS' && <CheckCircle2 className="w-3.5 h-3.5 text-fp-emerald" />}
          {status === 'FAILED' && <AlertCircle className="w-3.5 h-3.5 text-fp-rose" />}
        </div>
      </div>

      <div className="text-sm font-medium text-fp-text">{label}</div>
      <div className="text-[11px] font-mono text-fp-text-muted mt-1 px-2 py-0.5 rounded bg-fp-card border border-fp-border/70 inline-block">
        {rule.field} {rule.operator} {String(rule.value)}
      </div>

      {/* True Branch Handle */}
      <div className="absolute -right-3 top-4 flex items-center">
        <Handle
          id="true"
          type="source"
          position={Position.Right}
          className="!bg-fp-emerald !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
        />
        <span className="text-[9px] font-bold text-fp-emerald absolute right-4">TRUE</span>
      </div>

      {/* False Branch Handle */}
      <div className="absolute -right-3 bottom-4 flex items-center">
        <Handle
          id="false"
          type="source"
          position={Position.Right}
          className="!bg-fp-rose !border-fp-bg !w-3 !h-3 hover:!scale-125 transition-transform"
        />
        <span className="text-[9px] font-bold text-fp-rose absolute right-4">FALSE</span>
      </div>
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';
