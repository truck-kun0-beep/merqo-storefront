import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { storeApi } from '../api/client';
import { resetMockState, setMockSimulation } from '../mocks/handler';
import { renderStorefront } from './testUtils';

describe('Add to cart and cart quote with issues', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMockState();
    vi.stubEnv('VITE_STORE_MOCKS', '1');
  });

  it('adds item to cart, quotes on every quantity change, and displays quote issues', async () => {
    const user = userEvent.setup();
    const quoteSpy = vi.spyOn(storeApi, 'quoteCart');

    // Pre-seed cart with quantity 5 of a low-stock variant (maxQuantity = 2) to observe QUANTITY_REDUCED
    window.localStorage.setItem(
      'merqo_storefront_cart_v1',
      JSON.stringify([{ variantId: 'var_prod_09_42', quantity: 5 }]),
    );
    // Also simulate a price override to observe PRICE_CHANGED
    setMockSimulation({
      priceOverrides: { var_prod_09_42: 3590 },
    });

    renderStorefront(['/cart']);

    await waitFor(() => {
      expect(screen.getByText(/quantity reduced from 5 to 2/i)).toBeInTheDocument();
      expect(screen.getByText(/price updated from ৳3490 to ৳3590/i)).toBeInTheDocument();
    });

    const initialCalls = quoteSpy.mock.calls.length;
    expect(initialCalls).toBeGreaterThanOrEqual(1);

    // Decreasing quantity triggers another /cart/quote call
    await user.click(screen.getByRole('button', { name: /Decrease quantity for Strider Knit Runner/i }));

    await waitFor(() => {
      expect(quoteSpy.mock.calls.length).toBeGreaterThan(initialCalls);
    });

    quoteSpy.mockRestore();
  });

  it('adds a product from PDP and opens the cart drawer with server quote', async () => {
    const user = userEvent.setup();
    renderStorefront(['/products/dhanmondi-court-low']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Dhanmondi Court Low' })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Shopping cart' })).toBeInTheDocument();
      expect(screen.getByText('Estimated Total')).toBeInTheDocument();
    });
  });
});
