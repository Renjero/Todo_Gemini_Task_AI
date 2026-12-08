import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({
  size = 'md',
  label = '',
  fullHeight = false,
}) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  };

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullHeight ? 'min-h-[260px]' : ''
      }`}
      role="status"
      aria-live="polite"
    >
      <Loader2
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin text-violet-400`}
      />
      {label ? (
        <p className="text-sm text-zinc-400">{label}</p>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );
}
