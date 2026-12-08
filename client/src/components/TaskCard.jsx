import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react';
import {
  TASK_STATUSES,
  formatRelativeDate,
  getStatusMeta,
  normalizeStatusKey,
} from '../utils/taskHelpers';

export default function TaskCard({
  task,
  onView,
  onEdit,
  onDelete,
  onStatusChange,
  isUpdating = false,
}) {
  const statusMeta = getStatusMeta(task.status);
  const currentKey = normalizeStatusKey(task.status);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-900">
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>

          <div className="flex items-center gap-1 opacity-90 sm:opacity-70 sm:group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => onView(task)}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
              title="View details"
              aria-label={`View details for ${task.title}`}
            >
              <Eye className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-violet-300"
              title="Edit task"
              aria-label={`Edit ${task.title}`}
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-red-400"
              title="Delete task"
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onView(task)}
          className="mt-3 block w-full text-left"
        >
          <h3 className="line-clamp-1 text-base font-semibold text-zinc-100 transition-colors group-hover:text-violet-300">
            {task.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-400">
            {task.description || 'No description provided.'}
          </p>
        </button>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-zinc-800/80 pt-3.5">
        <div className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Calendar className="h-3.5 w-3.5" />
          <span>{formatRelativeDate(task.createdAt || task.updatedAt)}</span>
        </div>

        {onStatusChange && (
          <select
            value={currentKey}
            disabled={isUpdating}
            onChange={(e) => onStatusChange(task, e.target.value)}
            aria-label={`Change status for ${task.title}`}
            className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 focus:border-violet-500 focus:outline-none disabled:opacity-50"
          >
            {TASK_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </article>
  );
}
