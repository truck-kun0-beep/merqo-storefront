import { useEffect } from 'react';

interface TurnstileWidgetProps {
  token: string;
  onToken: (token: string) => void;
}

export function TurnstileWidget({ token, onToken }: TurnstileWidgetProps) {
  const isMockMode = import.meta.env.DEV && import.meta.env.VITE_STORE_MOCKS === '1';

  useEffect(() => {
    if (isMockMode && !token) {
      onToken('mock-turnstile-token');
    }
  }, [isMockMode, token, onToken]);

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-3 text-xs text-[var(--color-text-muted)]">
      {isMockMode ? (
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[var(--color-text)]">
            Bot protection verified (dev mock token)
          </span>
          <span className="rounded-[var(--radius-full)] bg-[var(--color-success-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-success)]">
            Verified
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <span>Human verification check</span>
          <button
            type="button"
            onClick={() => onToken('turnstile-verified-token')}
            className="rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1 font-medium text-[var(--color-text)] hover:bg-[var(--color-bg-muted)]"
          >
            {token ? 'Verified' : 'Verify'}
          </button>
        </div>
      )}
    </div>
  );
}
