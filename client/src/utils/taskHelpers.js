export const TASK_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export function normalizeStatusKey(status) {
  if (!status) return 'pending';
  const normalized = String(status).trim().toLowerCase().replace(/_/g, '-');
  if (normalized === 'in progress') return 'in-progress';
  return normalized;
}

export function getStatusMeta(status) {
  const key = normalizeStatusKey(status);

  switch (key) {
    case 'completed':
      return {
        key: 'completed',
        label: 'Completed',
        badgeClass:
          'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
        dotClass: 'bg-emerald-400',
      };
    case 'in-progress':
      return {
        key: 'in-progress',
        label: 'In Progress',
        badgeClass:
          'bg-blue-500/15 text-blue-300 border border-blue-500/30',
        dotClass: 'bg-blue-400',
      };
    case 'pending':
    default:
      return {
        key: 'pending',
        label: 'Pending',
        badgeClass:
          'bg-amber-500/15 text-amber-300 border border-amber-500/30',
        dotClass: 'bg-amber-400',
      };
  }
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeDate(dateString) {
  if (!dateString) return 'Just now';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'Just now';
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
