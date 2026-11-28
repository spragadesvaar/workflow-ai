import React, { useState } from 'react';
import { Settings, Shield, Globe, Clock, CheckCircle2, User, Key, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

export const SettingsView: React.FC = () => {
  const { user } = useAuth();
  const [timeoutSec, setTimeoutSec] = useState(30);
  const [maxRetries, setMaxRetries] = useState(2);
  const [timezone, setTimezone] = useState('UTC');
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('fp_settings_timeout', String(timeoutSec));
    localStorage.setItem('fp_settings_retries', String(maxRetries));
    localStorage.setItem('fp_settings_tz', timezone);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex-1 h-full overflow-y-auto bg-fp-bg p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-fp-border/60">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-fp-purple-light" />
            <span>Workspace & Platform Settings</span>
          </h1>
          <p className="text-xs text-fp-text-muted mt-1">
            Manage execution thresholds, security filters, inbound webhook configurations, and user profile credentials.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="px-4 py-2 rounded-xl bg-fp-purple hover:bg-fp-purple-light text-white text-xs font-semibold shadow-glow-purple flex items-center gap-2 transition-all"
        >
          {saved ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{saved ? 'Settings Saved' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Execution & Resilience */}
        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-fp-purple/15 flex items-center justify-center">
              <Clock className="w-4 h-4 text-fp-purple-light" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Execution Engine Resilience</h3>
              <p className="text-[11px] text-fp-text-muted">Timeout boundaries and failure recovery limits</p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                Default Execution Timeout (Seconds)
              </label>
              <input
                type="number"
                min="5"
                max="120"
                value={timeoutSec}
                onChange={(e) => setTimeoutSec(parseInt(e.target.value, 10))}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fp-purple-light"
              />
              <span className="text-[10px] text-fp-text-subtle mt-1 block">Workflows running longer than this limit will automatically terminate with a TIMEOUT status.</span>
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                Max Node Retries on Transient Failure
              </label>
              <input
                type="number"
                min="0"
                max="5"
                value={maxRetries}
                onChange={(e) => setMaxRetries(parseInt(e.target.value, 10))}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fp-purple-light"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1.5">
                System Timezone for Scheduled Triggers
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full bg-fp-card border border-fp-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-fp-purple-light"
              >
                <option value="UTC">UTC (Coordinated Universal Time)</option>
                <option value="America/New_York">America/New_York (EST / EDT)</option>
                <option value="America/Los_Angeles">America/Los_Angeles (PST / PDT)</option>
                <option value="Europe/London">Europe/London (GMT / BST)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Security & Webhook Settings */}
        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <Shield className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Security & SSRF Safeguards</h3>
              <p className="text-[11px] text-fp-text-muted">Production network filtering and isolation rules</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-3.5 rounded-xl bg-fp-card border border-fp-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">SSRF Outbound Validator</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-fp-text-muted leading-relaxed">
                Prevents outbound HTTP actions from reaching RFC 1918 private subnets (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), loopback addresses (127.0.0.1, localhost), and cloud metadata endpoints (169.254.169.254).
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-fp-card border border-fp-border space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">Credential Masking</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                  ENFORCED
                </span>
              </div>
              <p className="text-[11px] text-fp-text-muted leading-relaxed">
                All passwords, authorization bearer headers, and external API keys are recursively redacted before being committed to persistent execution logs.
              </p>
            </div>
          </div>
        </div>

        {/* User Account Info */}
        <div className="p-6 rounded-2xl bg-fp-surface border border-fp-border space-y-4 col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-fp-cyan/15 flex items-center justify-center">
              <User className="w-4 h-4 text-fp-cyan" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Workspace Account Profile</h3>
              <p className="text-[11px] text-fp-text-muted">Authenticated user credentials and resource tenant boundary</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-3.5 rounded-xl bg-fp-card border border-fp-border">
              <span className="text-[10px] uppercase font-bold text-fp-text-subtle block mb-1">Full Name</span>
              <span className="text-xs font-semibold text-white">{user?.name || 'Alex Rivera'}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-fp-card border border-fp-border">
              <span className="text-[10px] uppercase font-bold text-fp-text-subtle block mb-1">Email Address</span>
              <span className="text-xs font-semibold text-white">{user?.email || 'alex@aistudio.io'}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-fp-card border border-fp-border">
              <span className="text-[10px] uppercase font-bold text-fp-text-subtle block mb-1">Workspace Tenant ID</span>
              <span className="text-xs font-mono text-emerald-400 truncate block">{user?.id || '6af58574f0d897448ef25265'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
