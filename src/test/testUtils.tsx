import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StorefrontRoutes } from '../App';
import { CartProvider } from '../context/CartContext';

export function renderStorefront(initialEntries: string[] = ['/']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <CartProvider>
          <StorefrontRoutes />
        </CartProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
