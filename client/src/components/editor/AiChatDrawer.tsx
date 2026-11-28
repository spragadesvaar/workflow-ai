import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Send, Sparkles, Loader2, Wrench, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../services/api.js';

interface AiChatDrawerProps {
  currentWorkflow: any;
  onApplyWorkflowDraft: (draft: any) => void;
}

export const AiChatDrawer: React.FC<AiChatDrawerProps> = ({
  currentWorkflow,
  onApplyWorkflowDraft,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string; details?: any }>>([
    {
      sender: 'ai',
      text: 'I reviewed your workflow and noticed a missing decision step after the AI Agent. Adding a condition node would improve routing by sending standard requests to auto-reply, urgent or VIP cases to admin, and unclear requests to task creation. Generate this logic automatically?',
    },
  ]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || loading) return;

    const newMessages = [...messages, { sender: 'user' as const, text }];
    setMessages(newMessages);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await api.chatAi(text, currentWorkflow);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: res.data.reply || 'Workflow updated with requested enhancements.',
        },
      ]);

      if (res.data.suggestedWorkflow) {
        onApplyWorkflowDraft(res.data.suggestedWorkflow);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: `Error updating workflow: ${err.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDebugWorkflow = async () => {
    setLoading(true);
    setMessages((prev) => [...prev, { sender: 'user', text: 'Run AI Workflow Debugger on current graph' }]);
    try {
      const res = await api.debugWorkflow(currentWorkflow);
      const data = res.data;
      const report = `AI Debugger Results (Health Score: ${data.healthScore}/100 - ${data.status.toUpperCase()}):\n${data.summary}\n` +
        (data.issues.length > 0 
          ? data.issues.map((iss: any) => `• [${iss.type.toUpperCase()}] ${iss.message}${iss.fix ? ` (Fix: ${iss.fix})` : ''}`).join('\n')
          : 'All nodes, triggers, and branches pass graph validation.');
      
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: report, details: data.issues }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: `Debugger failed: ${err.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOptimizeWorkflow = async () => {
    setLoading(true);
    setMessages((prev) => [...prev, { sender: 'user', text: 'Analyze and optimize workflow throughput' }]);
    try {
      const res = await api.optimizeWorkflow(currentWorkflow);
      const data = res.data;
      const report = `AI Optimizer Report (Grade: ${data.grade}, Est. Speedup: +${data.estimatedSpeedupMs}ms):\n` +
        data.optimizations.map((opt: any) => `• [${opt.category}] ${opt.title}: ${opt.description}`).join('\n\n');

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: report }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: `Optimizer failed: ${err.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-[430px] rounded-2xl bg-fp-surface/95 backdrop-blur-md border border-fp-border/80 shadow-2xl overflow-hidden transition-all duration-300">
      {/* Header */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-3 bg-fp-card/80 border-b border-fp-border/50 flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-fp-purple-light" />
          <span className="text-xs font-semibold text-white">AI collaboration chat</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="AI Debugger"
            onClick={(e) => {
              e.stopPropagation();
              handleDebugWorkflow();
            }}
            className="p-1 rounded-lg hover:bg-fp-surface text-cyan-400 text-[10px] flex items-center gap-1 font-medium transition-colors"
          >
            <Wrench className="w-3 h-3" />
            <span>Debug</span>
          </button>
          <button
            type="button"
            title="AI Optimizer"
            onClick={(e) => {
              e.stopPropagation();
              handleOptimizeWorkflow();
            }}
            className="p-1 rounded-lg hover:bg-fp-surface text-fp-purple-light text-[10px] flex items-center gap-1 font-medium transition-colors"
          >
            <Zap className="w-3 h-3" />
            <span>Optimize</span>
          </button>
          <button className="text-fp-text-muted hover:text-white transition-colors">
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Content */}
      {isOpen && (
        <div className="p-4 flex flex-col justify-between h-[300px]">
          {/* Messages scroll */}
          <div className="overflow-y-auto space-y-3 pr-1 text-xs flex-1">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'ai'
                    ? 'bg-fp-card text-fp-text border border-fp-border/60'
                    : 'bg-fp-purple/20 text-white border border-fp-purple/30 ml-6'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-fp-purple-light p-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>AI Architect analyzing and generating logic...</span>
              </div>
            )}
          </div>

          {/* Quick Suggestions & Input */}
          <div className="mt-2 pt-2 border-t border-fp-border/40 space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleSendMessage('Add VIP condition branch after AI Agent')}
                className="text-[10px] px-2.5 py-1 rounded-full bg-fp-card hover:bg-fp-card-secondary text-fp-purple-light border border-fp-purple/30 whitespace-nowrap transition-colors"
              >
                + Add condition branch
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Add email notification node')}
                className="text-[10px] px-2.5 py-1 rounded-full bg-fp-card hover:bg-fp-card-secondary text-fp-cyan border border-fp-cyan/30 whitespace-nowrap transition-colors"
              >
                + Add email alert
              </button>
              <button
                type="button"
                onClick={() => handleSendMessage('Add task creation node for CRM')}
                className="text-[10px] px-2.5 py-1 rounded-full bg-fp-card hover:bg-fp-card-secondary text-emerald-400 border border-emerald-500/30 whitespace-nowrap transition-colors"
              >
                + Create CRM task
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type a message or instruction..."
                disabled={loading}
                className="flex-1 bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors"
              />
              <button
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="p-2 rounded-xl bg-gradient-to-r from-fp-purple-dark to-fp-purple text-white shadow-glow-purple disabled:opacity-40 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
