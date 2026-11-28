import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Sparkles, 
  Send, 
  Mail, 
  Globe, 
  Database, 
  Clock, 
  GitFork, 
  ArrowRightLeft, 
  Plus, 
  FileText, 
  CheckSquare, 
  Bell, 
  RotateCw,
  Terminal
} from 'lucide-react';

interface NodeLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNode: (nodeType: string, label: string) => void;
}

export const NodeLibraryModal: React.FC<NodeLibraryModalProps> = ({
  isOpen,
  onClose,
  onAddNode,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const categories = [
    {
      name: 'Triggers',
      items: [
        { type: 'trigger.webhook', label: 'Webhook Trigger', desc: 'Listen for external HTTP webhooks', icon: <Globe className="w-4 h-4 text-fp-cyan" /> },
        { type: 'trigger.manual', label: 'Manual Trigger', desc: 'Trigger on demand from dashboard or API', icon: <Send className="w-4 h-4 text-fp-cyan" /> },
        { type: 'trigger.schedule', label: 'Schedule Trigger', desc: 'Execute on recurring cron intervals', icon: <Clock className="w-4 h-4 text-fp-cyan" /> },
        { type: 'trigger.form', label: 'Form Submission', desc: 'Trigger on website contact form payload', icon: <FileText className="w-4 h-4 text-fp-cyan" /> },
      ],
    },
    {
      name: 'AI Capabilities',
      items: [
        { type: 'ai.agent', label: 'AI Agent Orchestrator', desc: 'Autonomous agent with tools & memory', icon: <Sparkles className="w-4 h-4 text-emerald-400" /> },
        { type: 'ai.generate_text', label: 'Generate AI Text', desc: 'Fast LLM completion & summarization', icon: <Sparkles className="w-4 h-4 text-emerald-400" /> },
      ],
    },
    {
      name: 'Actions',
      items: [
        { type: 'action.create_task', label: 'Create CRM Task', desc: 'Assign actionable work ticket to team', icon: <CheckSquare className="w-4 h-4 text-emerald-400" /> },
        { type: 'action.send_notification', label: 'Send Notification', desc: 'Broadcast alert to in-app channel or webhook', icon: <Bell className="w-4 h-4 text-amber-400" /> },
        { type: 'action.send_email', label: 'Send Email', desc: 'Dispatch notifications via SMTP', icon: <Mail className="w-4 h-4 text-amber-400" /> },
        { type: 'action.http_request', label: 'HTTP Request', desc: 'SSRF-protected REST API call', icon: <Send className="w-4 h-4 text-sky-400" /> },
        { type: 'action.save_data', label: 'Save Data', desc: 'Store record into database collection', icon: <Database className="w-4 h-4 text-pink-400" /> },
        { type: 'action.update_data', label: 'Update Data', desc: 'Modify existing database record attributes', icon: <RotateCw className="w-4 h-4 text-indigo-400" /> },
        { type: 'action.record_log', label: 'Record Execution Log', desc: 'Append structured audit log entry', icon: <Terminal className="w-4 h-4 text-teal-400" /> },
        { type: 'action.transform_data', label: 'Transform Data', desc: 'Format and map payload attributes', icon: <ArrowRightLeft className="w-4 h-4 text-purple-400" /> },
        { type: 'action.delay', label: 'Delay', desc: 'Pause workflow execution for N seconds', icon: <Clock className="w-4 h-4 text-yellow-400" /> },
      ],
    },
    {
      name: 'Logic & Flow',
      items: [
        { type: 'logic.condition', label: 'If / Else Condition', desc: 'Branch execution based on rules', icon: <GitFork className="w-4 h-4 text-amber-400" /> },
      ],
    },
  ];

  const filteredCategories = categories.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.desc.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-fp-surface border border-fp-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="p-4 border-b border-fp-border/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">Node Library</h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-fp-card text-fp-text-muted border border-fp-border">
              Click to Add or Drag onto Canvas
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-fp-text-muted hover:text-white hover:bg-fp-card transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-fp-border/40">
          <div className="relative">
            <Search className="w-4 h-4 text-fp-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search triggers, AI models, actions, logic..."
              className="w-full bg-fp-card border border-fp-border rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors"
            />
          </div>
        </div>

        {/* Categories List */}
        <div className="p-4 overflow-y-auto space-y-5 flex-1">
          {filteredCategories.map((category) => (
            <div key={category.name}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-fp-text-subtle mb-2.5">
                {category.name}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {category.items.map((item) => (
                  <div
                    key={item.type}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/flowpilot-node', JSON.stringify(item));
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onClick={() => {
                      onAddNode(item.type, item.label);
                      onClose();
                    }}
                    className="flex items-start gap-3 p-3 rounded-xl bg-fp-card/70 border border-fp-border/70 hover:border-fp-purple-light hover:bg-fp-surface-hover transition-all text-left group cursor-grab active:cursor-grabbing"
                  >
                    <div className="p-2 rounded-lg bg-fp-surface border border-fp-border/80 group-hover:scale-110 transition-transform shrink-0">
                      {item.icon}
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-xs font-semibold text-white group-hover:text-fp-purple-light transition-colors truncate">
                        {item.label}
                      </div>
                      <div className="text-[10px] text-fp-text-muted mt-0.5 line-clamp-1">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
