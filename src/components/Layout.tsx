import type { ReactNode } from 'react';
import { useStoreConfig } from '../api/queries';
import { AnnouncementBar } from './AnnouncementBar';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';
import { Header } from './Header';

export function Layout({ children }: { children: ReactNode }) {
  const { data: config } = useStoreConfig();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-[var(--color-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <AnnouncementBar messages={config?.announcements ?? []} />
      <Header config={config} />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer config={config} />
      <CartDrawer />
    </div>
  );
}
