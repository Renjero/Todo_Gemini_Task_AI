import { X, Calendar, Clock, Pencil, Trash2, Hash } from 'lucide-react';
import { formatDate, getStatusMeta } from '../utils/taskHelpers';
import LoadingSpinner from './LoadingSpinner';

export default function TaskDetailModal({
  isOpen,
  task,
  isLoading = false,
  error = '',
  onClose,
  onEdit,
  onDelete,
}) {
  if (!isOpen) return null;

  const statusMeta = task ? getStatusMeta(task.status) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <h2
            id="task-detail-title"
            className="text-lg font-semibold text-zinc-100"
          >
            Task Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="py-5">
          {isLoading ? (
            <LoadingSpinner size="md" label="Loading task details..." fullHeight />
          ) : error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          ) : task ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                  />
                  {statusMeta.label}
                </span>

                {task.id && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-950 px-2.5 py-1 font-mono text-[11px] text-zinc-500">
                    <Hash className="h-3 w-3" />
                    {task.id}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-xl font-semibold text-zinc-100">
                  {task.title}
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                  {task.description || 'No description provided for this task.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/70 p-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                      Created
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-300">
                      {formatDate(task.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 text-zinc-500" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                      Last Updated
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-300">
                      {formatDate(task.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {task && !isLoading && (
          <div className="flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/20"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:from-violet-500 hover:to-blue-500"
            >
              <Pencil className="h-4 w-4" />
              Edit Task
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
