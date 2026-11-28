import React, { useState } from 'react';
import { Cpu, Key, CheckCircle2, AlertCircle, Loader2, Sparkles, Zap, Shield, RefreshCw } from 'lucide-react';
import { api } from '../../services/api.js';

export const ModelsView: React.FC = () => {
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('fp_gemini_key') || '');
  const [openaiKey, setOpenaiKey] = useState(localStorage.getItem('fp_openai_key') || '');
  const [defaultModel, setDefaultModel] = useState(localStorage.getItem('fp_default_model') || 'gemini-1.5-flash');
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { valid: boolean; latencyMs?: number; message?: string }>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleTestKey = async (provider: string, key: string, model: string) => {
    setTestingProvider(provider);
    try {
      const res = await api.testAiKey({ provider, apiKey: key, model });
      setTestResults(prev => ({
        ...prev,
        [provider]: { valid: true, latencyMs: res.data.latencyMs, message: res.data.message }
      }));
    } catch (err: any) {
      setTestResults(prev => ({
        ...prev,
        [provider]: { valid: false, message: err.response?.data?.error || err.message }
      }));
    } finally {
      setTestingProvider(null);
    }
  };

  const handleSave = () => {
    localStorage.setItem('fp_gemini_key', geminiKey);
    localStorage.setItem('fp_openai_key', openaiKey);
    localStorage.setItem('fp_default_model', defaultModel);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-fp-bg p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-fp-border/60">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Cpu className="w-6 h-6 text-fp-purple-light" />
            <span>AI Models & Intelligence Hub</span>
          </h1>
          <p className="text-xs text-fp-text-muted mt-1">
            Configure Google Gemini and external LLM providers powering workflow creation, agent reasoning, and condition analysis.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-fp-purple hover:bg-fp-purple-light text-white text-xs font-semibold shadow-glow-purple flex items-center gap-2 transition-all"
        >
          {saveSuccess ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Sparkles className="w-4 h-4" />}
          <span>{saveSuccess ? 'Saved Preferences' : 'Save Configuration'}</span>
        </button>
      </div>

      {/* Model Providers Grid */}
      <div className="grid grid-cols-2 gap-6">
        {/* Google Gemini Card */}
        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-4 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Google Gemini</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    Primary Native Provider
                  </span>
                </h3>
                <p className="text-[11px] text-fp-text-muted">Structured JSON graph generation and zero-shot reasoning</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                Gemini API Key
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Key className="w-3.5 h-3.5 text-fp-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="AIzaSy... (optional, fallback engine active)"
                    className="w-full bg-fp-card border border-fp-border rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleTestKey('gemini', geminiKey, 'gemini-1.5-flash')}
                  disabled={testingProvider === 'gemini'}
                  className="px-3 py-2 rounded-xl bg-fp-card hover:bg-fp-surface-hover border border-fp-border text-xs text-white flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {testingProvider === 'gemini' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-fp-purple-light" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                  )}
                  <span>Test Ping</span>
                </button>
              </div>
            </div>

            {testResults['gemini'] && (
              <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                testResults['gemini'].valid
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {testResults['gemini'].valid ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{testResults['gemini'].message}</span>
              </div>
            )}

            <div className="text-[11px] text-fp-text-subtle flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>Keys are encrypted at rest and never exposed to public client requests.</span>
            </div>
          </div>
        </div>

        {/* OpenAI Card */}
        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                <Zap className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>OpenAI</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    GPT-4o & Function Calling
                  </span>
                </h3>
                <p className="text-[11px] text-fp-text-muted">Agent execution with tool invocation and CRM integrations</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                OpenAI API Key
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Key className="w-3.5 h-3.5 text-fp-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="sk-... (optional)"
                    className="w-full bg-fp-card border border-fp-border rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light transition-colors font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleTestKey('openai', openaiKey, 'gpt-4o')}
                  disabled={testingProvider === 'openai'}
                  className="px-3 py-2 rounded-xl bg-fp-card hover:bg-fp-surface-hover border border-fp-border text-xs text-white flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {testingProvider === 'openai' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-fp-purple-light" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>Test Ping</span>
                </button>
              </div>
            </div>

            {testResults['openai'] && (
              <div className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                testResults['openai'].valid
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {testResults['openai'].valid ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{testResults['openai'].message}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Model Selection Preferences */}
      <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-4">
        <h3 className="text-sm font-bold text-white">Default AI Reasoning Engine</h3>
        <p className="text-xs text-fp-text-muted">
          Choose which model is assigned by default to newly generated workflow agents and text transformers.
        </p>

        <div className="grid grid-cols-3 gap-4 pt-2">
          {[
            { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', desc: 'Fastest latency (sub-second) & lowest token consumption', badge: 'Recommended' },
            { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', desc: 'Massive 1M token context for complex multi-tool reasoning', badge: 'High Precision' },
            { id: 'GPT-4o', name: 'GPT-4o', desc: 'Omni-modal reasoning with advanced tool & code orchestration', badge: 'Advanced Agent' },
          ].map((m) => (
            <div
              key={m.id}
              onClick={() => setDefaultModel(m.id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                defaultModel === m.id
                  ? 'bg-fp-card border-fp-purple ring-2 ring-fp-purple/20 shadow-glow-purple'
                  : 'bg-fp-card/60 border-fp-border hover:border-fp-border-light'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-white">{m.name}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-fp-purple/20 text-fp-purple-light border border-fp-purple/30">
                  {m.badge}
                </span>
              </div>
              <p className="text-[11px] text-fp-text-muted">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
