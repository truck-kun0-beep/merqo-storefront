import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StoreApiError, storeApi } from '../api/client';
import { formatDate, formatMoney } from '../lib/format';
import { resetMockState } from '../mocks/handler';
import { renderStorefront } from './testUtils';

describe('Filters, URL state, formatting, and Zod contract validation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMockState();
    vi.stubEnv('VITE_STORE_MOCKS', '1');
  });

  it('formats money with BDT symbol & thousands separators and dates as 20 Nov 2026', () => {
    expect(formatMoney(1250)).toBe('৳1,250');
    expect(formatMoney(3490.5)).toBe('৳3,490.50');
    expect(formatDate('2026-11-20T14:15:00Z')).toBe('20 Nov 2026');
  });

  it('reads URL query state on initial load and updates filters/sort interactively', async () => {
    const user = userEvent.setup();
    renderStorefront(['/collections/sneakers?onSale=true&sort=price_asc']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Sneakers' })).toBeInTheDocument();
    });

    const onSaleCheckbox = screen.getByLabelText('On sale') as HTMLInputElement;
    expect(onSaleCheckbox.checked).toBe(true);

    const sortSelect = screen.getByLabelText('Sort by:') as HTMLSelectElement;
    expect(sortSelect.value).toBe('price_asc');

    await user.selectOptions(sortSelect, 'price_desc');
    await waitFor(() => {
      expect(sortSelect.value).toBe('price_desc');
    });

    // Toggle size 41 filter
    const size41Btn = screen.getByRole('button', { name: '41' });
    await user.click(size41Btn);
    await waitFor(() => {
      expect(size41Btn).toHaveAttribute('aria-pressed', 'true');
    });
  });

  it('throws a friendly StoreApiError when server payload breaks the Zod contract', async () => {
    vi.stubEnv('VITE_STORE_MOCKS', '0');

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ unexpected: 'shape' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(storeApi.getConfig()).rejects.toThrow(StoreApiError);

    fetchSpy.mockResolvedValueOnce(
      new Response(JSON.stringify({ unexpected: 'shape' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    try {
      await storeApi.getConfig();
    } catch (err) {
      expect(err).toBeInstanceOf(StoreApiError);
      expect((err as StoreApiError).errorCode).toBe('INVALID_RESPONSE');
      expect((err as StoreApiError).message).toMatch(/unexpected response/i);
    }

    fetchSpy.mockRestore();
  });
});
