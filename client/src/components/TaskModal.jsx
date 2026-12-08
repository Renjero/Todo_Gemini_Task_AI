import { X } from 'lucide-react';
import TaskForm from './TaskForm';

export default function TaskModal({
  isOpen,
  mode = 'create',
  task = null,
  onClose,
  onSubmit,
  isSubmitting = false,
  apiError = '',
}) {
  if (!isOpen) return null;

  const isEdit = mode === 'edit';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-zinc-100"
            >
              {isEdit ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              {isEdit
                ? 'Update task details or change its progress status.'
                : 'Add a new task to your workspace.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {apiError && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-300">
            {apiError}
          </div>
        )}

        <TaskForm
          initialData={isEdit ? task : null}
          onSubmit={onSubmit}
          onCancel={onClose}
          isSubmitting={isSubmitting}
          submitLabel={isEdit ? 'Update Task' : 'Create Task'}
        />
      </div>
    </div>
  );
}
