import React, { useState } from 'react';
import { Sparkles, Lock, Mail, User, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';

interface AuthModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        if (!name.trim()) throw new Error('Full name is required');
        await register(email, password, name);
      } else {
        await login(email, password);
      }
      if (onClose) onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-fp-surface border border-fp-border rounded-3xl shadow-2xl overflow-hidden p-8 space-y-6 relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-fp-purple/10 rounded-full blur-2xl pointer-events-none" />

        {/* Branding */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-fp-purple-dark to-fp-purple-light flex items-center justify-center shadow-glow-purple mb-1">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {isRegister ? 'Create your FlowPilot Workspace' : 'Welcome to FlowPilot AI'}
          </h2>
          <p className="text-xs text-fp-text-muted">
            {isRegister
              ? 'Start building, testing, and automating workflows with AI'
              : 'Sign in to access your automated execution pipelines'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex rounded-xl bg-fp-card p-1 border border-fp-border">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setError(null);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
              !isRegister ? 'bg-fp-purple text-white shadow-sm' : 'text-fp-text-muted hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setError(null);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isRegister ? 'bg-fp-purple text-white shadow-sm' : 'text-fp-text-muted hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isRegister && (
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-fp-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full bg-fp-card border border-fp-border rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-fp-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-fp-card border border-fp-border rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-fp-text-subtle block mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-fp-text-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-fp-card border border-fp-border rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-fp-text-subtle focus:outline-none focus:border-fp-purple-light"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-fp-purple-dark via-fp-purple to-fp-purple-light hover:brightness-110 text-white font-semibold text-xs shadow-glow-purple flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{isRegister ? 'Create Workspace' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 text-[11px] text-fp-text-subtle">
          <span>Demo Credentials: </span>
          <span className="font-mono text-fp-purple-light">alex@aistudio.io</span> / <span className="font-mono text-fp-purple-light">flowpilot123</span>
        </div>
      </div>
    </div>
  );
};
