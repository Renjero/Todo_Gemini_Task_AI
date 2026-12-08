import { Sparkles, User, Wrench, AlertCircle } from 'lucide-react';
import { formatDate } from '../utils/taskHelpers';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div
      className={`flex items-start gap-3 animate-fade-in ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {/* Avatar */}
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
          isUser
            ? 'border-zinc-700 bg-zinc-800 text-zinc-200'
            : isError
              ? 'border-red-500/30 bg-red-500/15 text-red-400'
              : 'border-violet-500/30 bg-gradient-to-br from-violet-600/30 to-blue-600/30 text-violet-300'
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4" />
        ) : isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
      </div>

      {/* Message Bubble */}
      <div
        className={`flex max-w-[82%] flex-col sm:max-w-[75%] ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div className="mb-1 flex items-center gap-2 px-1 text-[11px] text-zinc-500">
          <span className="font-medium text-zinc-400">
            {isUser ? 'You' : 'Gemini AI'}
          </span>
          {message.timestamp && <span>{formatDate(message.timestamp)}</span>}
        </div>

        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? 'rounded-tr-sm bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/15'
              : isError
                ? 'rounded-tl-sm border border-red-500/30 bg-red-500/10 text-red-200'
                : 'rounded-tl-sm border border-zinc-800 bg-zinc-900/90 text-zinc-200'
          }`}
        >
          {message.content}
        </div>

        {/* Backend tool calls indicator */}
        {!isUser &&
          Array.isArray(message.toolCalls) &&
          message.toolCalls.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {message.toolCalls.map((tool, index) => {
                const label =
                  typeof tool === 'string'
                    ? tool
                    : tool?.name || tool?.function?.name || 'Agent Tool';
                return (
                  <span
                    key={`${label}-${index}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300"
                  >
                    <Wrench className="h-3 w-3" />
                    {label}
                  </span>
                );
              })}
            </div>
          )}
      </div>
    </div>
  );
}
