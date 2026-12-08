import {
  LayoutDashboard,
  ListTodo,
  Clock,
  Loader,
  CheckCircle2,
  Sparkles,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'all', label: 'All Tasks', icon: ListTodo },
  { id: 'pending', label: 'Pending Tasks', icon: Clock },
  { id: 'in-progress', label: 'In Progress', icon: Loader },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
  { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeView,
  onSelectView,
  counts = {},
  isOpen,
  onClose,
}) {
  const getCountForItem = (id) => {
    if (id === 'all') return counts.total;
    if (id === 'pending') return counts.pending;
    if (id === 'in-progress') return counts.inProgress;
    if (id === 'completed') return counts.completed;
    return null;
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-zinc-800/80 bg-[#0b0b0f] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Logo */}
        <div className="flex h-16 items-center justify-between border-b border-zinc-800/80 px-5">
          <button
            type="button"
            onClick={() => {
              onSelectView('dashboard');
              onClose();
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight text-zinc-100">
                Gemini Task AI
              </span>
              <span className="block text-[11px] text-zinc-500">
                CRUD Agent Workspace
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Workspace
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const badgeCount = getCountForItem(item.id);
            const isAssistant = item.id === 'assistant';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onClose();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/20 to-blue-600/15 text-zinc-100 border border-violet-500/30 shadow-sm'
                    : 'text-zinc-400 border border-transparent hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive
                        ? 'text-violet-400'
                        : isAssistant
                          ? 'text-blue-400/80 group-hover:text-blue-400'
                          : 'text-zinc-500 group-hover:text-zinc-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>

                {typeof badgeCount === 'number' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      isActive
                        ? 'bg-violet-500/25 text-violet-200'
                        : 'bg-zinc-800/90 text-zinc-400'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}

                {isAssistant && (
                  <span className="rounded-md bg-gradient-to-r from-violet-600/30 to-blue-600/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-300">
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Info */}
        <div className="border-t border-zinc-800/80 p-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-violet-400 to-blue-400" />
              Powered by Gemini Agent
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
              Manage tasks manually or ask Gemini to create, filter, and update them.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
