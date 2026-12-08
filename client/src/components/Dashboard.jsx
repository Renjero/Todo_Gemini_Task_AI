import {
  ListTodo,
  Clock,
  Loader,
  CheckCircle2,
  Plus,
  Sparkles,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import StatsCard from './StatsCard';
import TaskCard from './TaskCard';
import LoadingSpinner from './LoadingSpinner';

export default function Dashboard({
  counts = { total: 0, pending: 0, inProgress: 0, completed: 0 },
  recentTasks = [],
  isLoading = false,
  error = '',
  onRetry,
  onNavigate,
  onAddTask,
  onOpenAssistant,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onQuickStatusChange,
  updatingTaskId = null,
}) {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900 via-zinc-900 to-[#141225] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-blue-600/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini CRUD Agent Ready
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
              Welcome back to{' '}
              <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
                Gemini Task AI
              </span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Track progress across your tasks, organize priorities manually, or let
              the Gemini AI Assistant handle task creation and updates via natural
              language.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onAddTask}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-600/25 transition-all hover:from-violet-500 hover:to-blue-500"
            >
              <Plus className="h-4 w-4" />
              Quick Add Task
            </button>

            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-violet-500/40 hover:bg-zinc-800"
            >
              <Sparkles className="h-4 w-4 text-violet-400" />
              Open AI Assistant
            </button>
          </div>
        </div>
      </section>

      {/* Error Notice */}
      {error && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3 text-sm text-red-200">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl border border-red-500/40 bg-red-500/15 px-3.5 py-1.5 text-xs font-medium text-red-200 transition-colors hover:bg-red-500/25"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Stats Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Tasks"
          value={counts.total}
          subtitle="View all tasks"
          icon={ListTodo}
          accent="violet"
          isLoading={isLoading}
          onClick={() => onNavigate('all')}
        />
        <StatsCard
          title="Pending Tasks"
          value={counts.pending}
          subtitle="Waiting to start"
          icon={Clock}
          accent="amber"
          isLoading={isLoading}
          onClick={() => onNavigate('pending')}
        />
        <StatsCard
          title="In Progress"
          value={counts.inProgress}
          subtitle="Currently active"
          icon={Loader}
          accent="blue"
          isLoading={isLoading}
          onClick={() => onNavigate('in-progress')}
        />
        <StatsCard
          title="Completed"
          value={counts.completed}
          subtitle="Finished tasks"
          icon={CheckCircle2}
          accent="emerald"
          isLoading={isLoading}
          onClick={() => onNavigate('completed')}
        />
      </section>

      {/* Recent Tasks Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-zinc-100">Recent Tasks</h3>
            <p className="text-xs text-zinc-500">
              Latest updates from your task board
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('all')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-400 transition-colors hover:text-violet-300"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-10">
            <LoadingSpinner size="md" label="Loading recent tasks..." />
          </div>
        ) : recentTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-300">
              No tasks available yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Create your first task manually or use the Gemini AI Assistant.
            </p>
            <button
              type="button"
              onClick={onAddTask}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recentTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onView={onViewTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
                onStatusChange={onQuickStatusChange}
                isUpdating={updatingTaskId === task.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
