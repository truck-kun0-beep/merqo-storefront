import { useEffect, useState } from 'react';

export function AnnouncementBar({ messages }: { messages: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [messages.length]);

  if (messages.length === 0) return null;

  const current = messages[index % messages.length];

  return (
    <div className="bg-[var(--color-primary)] text-[var(--color-text-inverse)]">
      <div className="mx-auto flex max-w-[var(--container-max)] items-center justify-between gap-2 px-4 py-2 text-xs sm:text-sm">
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev - 1 + messages.length) % messages.length)}
          aria-label="Previous announcement"
          className="rounded px-1.5 py-0.5 text-white/80 hover:bg-white/10 hover:text-white"
        >
          ‹
        </button>
        <p className="truncate text-center font-medium" aria-live="polite">
          {current}
        </p>
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % messages.length)}
          aria-label="Next announcement"
          className="rounded px-1.5 py-0.5 text-white/80 hover:bg-white/10 hover:text-white"
        >
          ›
        </button>
      </div>
    </div>
  );
}
