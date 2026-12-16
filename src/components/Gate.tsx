import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { verifyPassword } from '../utils';

interface GateProps {
  onUnlock: () => void;
  customPassword?: string;
}

export const Gate: React.FC<GateProps> = ({ onUnlock, customPassword }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shaking, setShaking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    setError('');

    const isValid = await verifyPassword(password, customPassword);
    setLoading(false);

    if (isValid) {
      try {
        sessionStorage.setItem('dfu', '1');
      } catch (err) {
        console.warn('sessionStorage not available', err);
      }
      onUnlock();
    } else {
      setError('That password is not correct. Please try again.');
      setShaking(true);
      setTimeout(() => setShaking(false), 450);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#fafafa] to-[#e8e8ed] dark:from-[#09090b] dark:to-[#18181b] p-4 text-[#151515] dark:text-[#f2f2f4] transition-colors duration-500">
      {/* Ambient background glowing orbs */}
      <div 
        className="absolute rounded-full filter blur-[60px] bg-white/80 dark:bg-zinc-800/60 pointer-events-none animate-float"
        style={{ width: '380px', height: '380px', left: '8%', top: '10%' }}
      />
      <div 
        className="absolute rounded-full filter blur-[60px] bg-[#bebfa9]/40 dark:bg-emerald-950/20 pointer-events-none animate-float"
        style={{ width: '320px', height: '320px', right: '10%', bottom: '8%', animationDelay: '-6s' }}
      />
      <div 
        className="absolute w-[260px] h-[260px] rounded-[40px] border border-black/5 dark:border-white/5 rotate-18 pointer-events-none"
        style={{ right: '18%', top: '12%' }}
      />

      {/* Frosted Glass Lock Card */}
      <div 
        className={`relative w-full max-w-[400px] p-8 sm:p-9 rounded-[26px] bg-white/60 dark:bg-zinc-900/60 backdrop-blur-2xl border border-white/80 dark:border-white/10 shadow-[0_20px_60px_rgba(20,20,40,0.08)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.5)] text-center transition-all ${
          shaking ? 'animate-shake' : 'animate-up'
        }`}
      >
        <div className="text-[12px] font-extrabold tracking-[0.25em] uppercase text-zinc-600 dark:text-zinc-400">
          DAYFORM
        </div>

        <div className="mt-4 mb-2 inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100">
          <Lock className="w-5 h-5 stroke-[1.8]" />
        </div>

        <h2 className="text-2xl font-semibold tracking-tight mt-2 mb-1">
          Welcome back.
        </h2>
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mb-6">
          Your personal space is ready.
        </p>

        <form onSubmit={handleSubmit} className="text-left space-y-3">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              autoComplete="current-password"
              className="w-full bg-white/80 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl px-4 py-3 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white pr-16 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {error && (
            <p className="text-xs text-red-500 dark:text-red-400 font-medium px-1">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold text-[13px] hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer shadow-sm"
          >
            {loading ? 'Checking…' : 'Unlock dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
};
