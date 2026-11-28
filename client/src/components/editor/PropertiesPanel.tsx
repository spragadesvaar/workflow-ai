import React from 'react';
import { X, Trash2, Sliders, Info, ShieldCheck } from 'lucide-react';

interface PropertiesPanelProps {
  selectedNode: any | null;
  onUpdateNode: (id: string, updatedData: any) => void;
  onDeleteNode: (id: string) => void;
  onClose: () => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedNode,
  onUpdateNode,
  onDeleteNode,
  onClose,
}) => {
  if (!selectedNode) {
    return (
      <aside className="w-80 h-full bg-fp-surface border-l border-fp-border p-5 flex flex-col items-center justify-center text-center select-none shrink-0">
        <Sliders className="w-8 h-8 text-fp-text-subtle mb-3" />
        <div className="text-sm font-semibold text-fp-text">No Node Selected</div>
        <div className="text-xs text-fp-text-muted mt-1 max-w-[200px]">
          Click on any trigger, agent, or action node on the canvas to configure its properties.
        </div>
      </aside>
    );
  }

  const { id, data } = selectedNode;
  const isAiAgent = data.nodeType === 'ai.agent' || selectedNode.type === 'aiAgentNode';
  const isTrigger = data.nodeType?.startsWith('trigger.');
  const isAction = data.nodeType?.startsWith('action.');
  const isCondition = data.nodeType === 'logic.condition';

  const handleFieldChange = (field: string, value: any) => {
    onUpdateNode(id, {
      ...data,
      [field]: value,
    });
  };

  const handleConfigChange = (key: string, value: any) => {
    onUpdateNode(id, {
      ...data,
      config: {
        ...(data.config || {}),
        [key]: value,
      },
    });
  };

  return (
    <aside className="w-80 h-full bg-fp-surface border-l border-fp-border flex flex-col justify-between shrink-0 select-none overflow-y-auto z-20">
      <div className="p-5 space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-fp-border/60">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-white">Properties</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-fp-card text-emerald-400 border border-emerald-500/30">
              ID: {id}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-fp-text-muted hover:text-white hover:bg-fp-card transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Node Name */}
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
            Node Name
          </label>
          <input
            type="text"
            value={data.label || ''}
            onChange={(e) => handleFieldChange('label', e.target.value)}
            className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={data.description || ''}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors resize-none"
          />
        </div>

        {/* AI Agent Specific Settings */}
        {isAiAgent && (
          <div className="space-y-4 pt-2 border-t border-fp-border/60">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                Chat Model
              </label>
              <select
                value={data.aiModel || 'GPT-4o'}
                onChange={(e) => handleFieldChange('aiModel', e.target.value)}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fp-purple-light transition-colors"
              >
                <option value="GPT-4o">GPT-4o</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                <option value="claude-3-5-sonnet">Claude 3.5 Sonnet</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle">
                  Max Iterations
                </label>
                <span className="text-xs font-mono text-emerald-400">
                  {data.maxIterations || 10}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                value={data.maxIterations || 10}
                onChange={(e) => handleFieldChange('maxIterations', parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                Memory Limit
              </label>
              <input
                type="text"
                value={data.memoryLimit || '50k tokens'}
                onChange={(e) => handleFieldChange('memoryLimit', e.target.value)}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fp-purple-light transition-colors"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                System Prompt
              </label>
              <textarea
                rows={3}
                value={data.config?.prompt || ''}
                onChange={(e) => handleConfigChange('prompt', e.target.value)}
                placeholder="Enter prompt instructions for this agent step..."
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors resize-none font-mono text-[11px]"
              />
            </div>
          </div>
        )}

        {/* HTTP Request Specific Settings */}
        {data.nodeType === 'action.http_request' && (
          <div className="space-y-4 pt-2 border-t border-fp-border/60">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                HTTP Method & URL
              </label>
              <div className="flex gap-2">
                <select
                  value={data.config?.method || 'POST'}
                  onChange={(e) => handleConfigChange('method', e.target.value)}
                  className="bg-fp-card border border-fp-border rounded-xl px-2 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
                <input
                  type="text"
                  value={data.config?.url || 'https://httpbin.org/post'}
                  onChange={(e) => handleConfigChange('url', e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>SSRF Filter Active: Internal private subnets and localhost are strictly protected.</span>
            </div>
          </div>
        )}

        {/* Email Specific Settings */}
        {data.nodeType === 'action.send_email' && (
          <div className="space-y-3 pt-2 border-t border-fp-border/60">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
                Recipient (To)
              </label>
              <input
                type="text"
                value={data.config?.to || 'admin@flowpilot.ai'}
                onChange={(e) => handleConfigChange('to', e.target.value)}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
                Subject
              </label>
              <input
                type="text"
                value={data.config?.subject || ''}
                onChange={(e) => handleConfigChange('subject', e.target.value)}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>
        )}

        {/* Condition Node Settings */}
        {isCondition && (
          <div className="space-y-3 pt-2 border-t border-fp-border/60">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
                Field Path
              </label>
              <input
                type="text"
                value={data.config?.rule?.field || 'score'}
                onChange={(e) =>
                  handleConfigChange('rule', {
                    ...(data.config?.rule || {}),
                    field: e.target.value,
                  })
                }
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-1.5 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
                  Operator
                </label>
                <select
                  value={data.config?.rule?.operator || 'gte'}
                  onChange={(e) =>
                    handleConfigChange('rule', {
                      ...(data.config?.rule || {}),
                      operator: e.target.value,
                    })
                  }
                  className="w-full bg-fp-card border border-fp-border rounded-xl px-2 py-1.5 text-xs text-white"
                >
                  <option value="equals">equals</option>
                  <option value="gte">&gt;=</option>
                  <option value="lte">&lt;=</option>
                  <option value="contains">contains</option>
                  <option value="exists">exists</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
                  Value
                </label>
                <input
                  type="text"
                  value={data.config?.rule?.value || '0.8'}
                  onChange={(e) =>
                    handleConfigChange('rule', {
                      ...(data.config?.rule || {}),
                      value: e.target.value,
                    })
                  }
                  className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Node Footer */}
      <div className="p-4 border-t border-fp-border/60">
        <button
          onClick={() => onDeleteNode(id)}
          className="w-full py-2 px-3 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete Node</span>
        </button>
      </div>
    </aside>
  );
};
