import { Menu, Plus, Sparkles, RefreshCw } from 'lucide-react';

const VIEW_TITLES = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of your tasks and AI workspace',
  },
  all: {
    title: 'All Tasks',
    subtitle: 'Search, filter, and manage every task',
  },
  pending: {
    title: 'Pending Tasks',
    subtitle: 'Tasks waiting to be started',
  },
  'in-progress': {
    title: 'In Progress',
    subtitle: 'Tasks currently underway',
  },
  completed: {
    title: 'Completed Tasks',
    subtitle: 'Tasks you have finished',
  },
  assistant: {
    title: 'AI Assistant',
    subtitle: 'Manage tasks through natural conversation with Gemini',
  },
  settings: {
    title: 'Settings',
    subtitle: 'API connection and workspace preferences',
  },
};

export default function Navbar({
  activeView,
  onOpenSidebar,
  onAddTask,
  onOpenAssistant,
  onRefresh,
  isRefreshing = false,
  apiConnected = null,
}) {
  const meta = VIEW_TITLES[activeView] || VIEW_TITLES.dashboard;

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-zinc-800/80 bg-[#09090b]/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-zinc-100 sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-zinc-500 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* API Status Pill */}
        {apiConnected !== null && (
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium md:inline-flex ${
              apiConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-300'
            }`}
            title={apiConnected ? 'Backend API reachable' : 'Backend API unreachable'}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                apiConnected ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            {apiConnected ? 'API Connected' : 'API Offline'}
          </div>
        )}

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
          title="Refresh data"
          aria-label="Refresh data"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-violet-400' : ''}`}
          />
        </button>

        {activeView !== 'assistant' && (
          <button
            type="button"
            onClick={onOpenAssistant}
            className="hidden items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:border-violet-500/40 hover:bg-zinc-800 sm:inline-flex"
          >
            <Sparkles className="h-4 w-4 text-violet-400" />
            <span>Ask AI</span>
          </button>
        )}

        <button
          type="button"
          onClick={onAddTask}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-lg shadow-violet-600/20 transition-all hover:from-violet-500 hover:to-blue-500"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Task</span>
        </button>
      </div>
    </header>
  );
}
