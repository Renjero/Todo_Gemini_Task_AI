import { useState } from 'react';
import { Server, CheckCircle2, AlertCircle, RefreshCw, Sliders } from 'lucide-react';
import { API_BASE_URL, checkApiConnection } from '../services/api';
import LoadingSpinner from './LoadingSpinner';

export default function SettingsView({
  defaultLimit,
  onChangeDefaultLimit,
  onClearChatHistory,
  chatMessageCount = 0,
}) {
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState(null);

  const handleTestConnection = async () => {
    setTesting(true);
    setStatus(null);
    try {
      const result = await checkApiConnection();
      setStatus({
        ok: true,
        message: `Connected to ${result.baseUrl} (${result.latencyMs} ms)`,
      });
    } catch (err) {
      setStatus({
        ok: false,
        message: err.message || 'Failed to connect to backend API.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in">
      {/* Backend API Card */}
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 text-violet-300">
              <Server className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Backend API Configuration
              </h2>
              <p className="text-xs text-zinc-400">
                Configured via <code className="text-violet-300">VITE_API_URL</code>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700 disabled:opacity-50"
          >
            {testing ? (
              <LoadingSpinner size="sm" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            Test Connection
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <p className="text-[11px] uppercase tracking-wider text-zinc-500">
            Active Base URL
          </p>
          <p className="mt-1 font-mono text-sm text-zinc-200">{API_BASE_URL}</p>
        </div>

        {status && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
              status.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/30 bg-red-500/10 text-red-200'
            }`}
          >
            {status.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            )}
            <span>{status.message}</span>
          </div>
        )}
      </section>

      {/* Workspace Preferences */}
      <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-300">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-zinc-100">
              Workspace Preferences
            </h2>
            <p className="text-xs text-zinc-400">
              Customize pagination and local assistant state
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-zinc-200">
                Default Tasks Per Page
              </p>
              <p className="text-xs text-zinc-500">
                Controls the page size sent to GET /api/tasks
              </p>
            </div>
            <select
              value={defaultLimit}
              onChange={(e) => onChangeDefaultLimit(Number(e.target.value))}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-200 focus:border-violet-500 focus:outline-none"
            >
              <option value={6}>6 tasks</option>
              <option value={9}>9 tasks</option>
              <option value={12}>12 tasks</option>
              <option value={24}>24 tasks</option>
            </select>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-zinc-200">
                AI Assistant Session History
              </p>
              <p className="text-xs text-zinc-500">
                Currently storing {chatMessageCount} message
                {chatMessageCount === 1 ? '' : 's'} in frontend state
              </p>
            </div>
            <button
              type="button"
              onClick={onClearChatHistory}
              disabled={chatMessageCount === 0}
              className="rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-40"
            >
              Clear Messages
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
