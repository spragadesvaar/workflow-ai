import React, { useState } from 'react';
import { X, Copy, Check, Globe, Send, Terminal, ShieldCheck } from 'lucide-react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: any;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, workflow }) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  if (!isOpen) return null;

  const webhookSlug = workflow?.webhookSlug || 'client-bot-webhook';
  const webhookUrl = `http://localhost:5000/api/webhooks/${webhookSlug}`;
  const curlCmd = `curl -X POST "${webhookUrl}" \\\n  -H "Content-Type: application/json" \\\n  -d '{"message": "Inbound event trigger", "score": 0.95}'`;

  const copyToClipboard = (text: string, type: 'url' | 'curl') => {
    navigator.clipboard.writeText(text);
    if (type === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setCopiedCurl(true);
      setTimeout(() => setCopiedCurl(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-fp-surface border border-fp-border rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-fp-border/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-fp-cyan" />
            <h3 className="text-sm font-bold text-white">Share & Webhook Integration</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-fp-text-muted hover:text-white hover:bg-fp-card transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
              Production Webhook Ingress URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={webhookUrl}
                className="flex-1 bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs font-mono text-fp-cyan focus:outline-none"
              />
              <button
                type="button"
                onClick={() => copyToClipboard(webhookUrl, 'url')}
                className="p-2 rounded-xl bg-fp-card hover:bg-fp-surface-hover border border-fp-border text-white transition-colors"
              >
                {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[10px] text-fp-text-muted mt-1">
              External systems (Stripe, GitHub, Telegram, Shopify) can dispatch HTTP POST payloads to trigger this workflow.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle">
                cURL Dispatch Snippet
              </label>
              <button
                type="button"
                onClick={() => copyToClipboard(curlCmd, 'curl')}
                className="text-[10px] text-fp-purple-light hover:underline flex items-center gap-1 font-mono"
              >
                {copiedCurl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-xl bg-fp-card/90 border border-fp-border text-emerald-400 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap leading-relaxed">
              {curlCmd}
            </pre>
          </div>

          <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Workflow must have status ACTIVE to execute incoming live webhook payloads.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
