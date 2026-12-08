import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Trash2, AlertCircle } from 'lucide-react';
import ChatMessage from './ChatMessage';

const SUGGESTED_PROMPTS = [
  'Show all my tasks.',
  'Create a new task.',
  'Show pending tasks.',
  'Complete my Node.js task.',
  'Delete a task.',
];

export default function ChatInterface({
  messages = [],
  onSendMessage,
  onClearMessages,
  isLoading = false,
  error = '',
}) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    setInput('');
    await onSendMessage(trimmed);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handlePromptClick = async (promptText) => {
    if (isLoading) return;
    await onSendMessage(promptText);
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[520px] flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/50 animate-fade-in">
      {/* Chat Header */}
      <div className="flex items-center justify-between gap-4 border-b border-zinc-800/80 bg-zinc-900/80 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 shadow-md shadow-violet-600/20">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">
              Gemini CRUD Agent
            </h2>
            <p className="text-xs text-zinc-400">
              Ask Gemini to view, create, update, or delete tasks
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearMessages}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Chat
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-600/20 to-blue-600/20 text-violet-300">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-100">
              How can I help with your tasks?
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">
              I connect directly to your backend task tools. Try a suggested prompt
              below or type your own request.
            </p>

            <div className="mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handlePromptClick(prompt)}
                  disabled={isLoading}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2 text-xs font-medium text-zinc-300 transition-all hover:border-violet-500/40 hover:bg-zinc-900 hover:text-violet-200 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}

            {/* Typing / Loading Animation */}
            {isLoading && (
              <div className="flex items-start gap-3 animate-fade-in">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-gradient-to-br from-violet-600/30 to-blue-600/30 text-violet-300">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                </div>
                <div className="rounded-2xl rounded-tl-sm border border-zinc-800 bg-zinc-900/90 px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400" />
                    <span className="ml-2 text-xs text-zinc-400">
                      Gemini is thinking...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* API Error Banner */}
      {error && (
        <div className="mx-4 mb-2 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-200 sm:mx-6">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Quick Prompts Bar when chat already started */}
      {messages.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto border-t border-zinc-800/60 bg-zinc-950/40 px-4 py-2 sm:px-6">
          <span className="shrink-0 text-[11px] font-medium text-zinc-500">
            Try:
          </span>
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handlePromptClick(prompt)}
              disabled={isLoading}
              className="shrink-0 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-300 transition-colors hover:border-violet-500/40 hover:text-violet-200 disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-zinc-800/80 bg-zinc-900/80 p-3 sm:p-4"
      >
        <div className="flex items-end gap-2.5 rounded-2xl border border-zinc-800 bg-zinc-950 p-2 focus-within:border-violet-500/60 focus-within:ring-2 focus-within:ring-violet-500/15">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Gemini to create, list, update, or delete tasks..."
            disabled={isLoading}
            className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 text-sm font-medium text-white shadow-lg shadow-violet-600/20 transition-all hover:from-violet-500 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[11px] text-zinc-500">
          Press <kbd className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-400">Enter</kbd>{' '}
          to send,{' '}
          <kbd className="rounded bg-zinc-800 px-1 py-0.5 text-zinc-400">
            Shift + Enter
          </kbd>{' '}
          for a new line.
        </p>
      </form>
    </div>
  );
}
