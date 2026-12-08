import {
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  AlertCircle,
  ClipboardList,
  X,
} from 'lucide-react';
import { TASK_STATUSES } from '../utils/taskHelpers';
import TaskCard from './TaskCard';
import LoadingSpinner from './LoadingSpinner';

export default function TaskList({
  tasks = [],
  pagination = { total: 0, page: 1, limit: 9, totalPages: 1 },
  statusFilter = 'all',
  onStatusFilterChange,
  searchQuery = '',
  onSearchChange,
  onPageChange,
  onLimitChange,
  isLoading = false,
  error = '',
  onRetry,
  onAddTask,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onQuickStatusChange,
  updatingTaskId = null,
}) {
  const { total, page, limit, totalPages } = pagination;
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const pageNumbers = [];
  const maxVisiblePages = 5;
  let startPage = Math.max(1, page - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }
  for (let p = startPage; p <= endPage; p += 1) {
    pageNumbers.push(p);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toolbar: Search & Status Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title..."
            aria-label="Search tasks by title"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 pl-10 pr-9 text-sm text-zinc-100 placeholder-zinc-500 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <ListFilter className="h-4 w-4 text-zinc-500" />
            <select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              aria-label="Filter tasks by status"
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 transition-colors hover:border-zinc-700 focus:border-violet-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              {TASK_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Tasks per page"
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 transition-colors hover:border-zinc-700 focus:border-violet-500 focus:outline-none"
          >
            <option value={6}>6 / page</option>
            <option value={9}>9 / page</option>
            <option value={12}>12 / page</option>
            <option value={24}>24 / page</option>
          </select>
        </div>
      </div>

      {/* Error State */}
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

      {/* Content Area */}
      {isLoading ? (
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-12">
          <LoadingSpinner size="lg" label="Fetching tasks..." />
        </div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-zinc-400">
            <ClipboardList className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-zinc-200">
            No tasks found
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-zinc-500">
            {searchQuery || statusFilter !== 'all'
              ? 'No tasks match your current search or filter criteria.'
              : 'Get started by creating your first task or asking Gemini AI to add one.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {(searchQuery || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onStatusFilterChange('all');
                }}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-700"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={onAddTask}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-600/20 transition-all hover:from-violet-500 hover:to-blue-500"
            >
              <Plus className="h-4 w-4" />
              Create Task
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tasks.map((task) => (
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

          {/* Pagination Bar */}
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/50 px-4 py-3 sm:flex-row">
            <p className="text-xs text-zinc-400">
              Showing <span className="font-medium text-zinc-200">{startItem}</span>–
              <span className="font-medium text-zinc-200">{endItem}</span> of{' '}
              <span className="font-medium text-zinc-200">{total}</span> tasks
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>

              {pageNumbers.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPageChange(p)}
                  className={`h-8 min-w-[32px] rounded-xl px-2.5 text-xs font-medium transition-all ${
                    p === page
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                      : 'border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                type="button"
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
