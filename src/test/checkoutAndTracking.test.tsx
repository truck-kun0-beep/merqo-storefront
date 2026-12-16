import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { storeApi } from '../api/client';
import { resetMockState, setMockSimulation } from '../mocks/handler';
import { renderStorefront } from './testUtils';

describe('Checkout validation, idempotency on retry, and order tracking timeline', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetMockState();
    vi.stubEnv('VITE_STORE_MOCKS', '1');
  });

  it('validates Bangladeshi phone 01XXXXXXXXX and requires reference only for wallet payments', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'merqo_storefront_cart_v1',
      JSON.stringify([{ variantId: 'var_prod_09_40', quantity: 1 }]),
    );

    renderStorefront(['/checkout']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Full Name/i), 'Rafiqul Islam');
    await user.type(screen.getByLabelText(/Mobile Number/i), '02912345678');
    await user.type(screen.getByLabelText(/Street Address/i), 'House 22, Banani');

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    expect(
      await screen.findByText(/Enter a valid Bangladeshi phone number \(01XXXXXXXXX\)/i),
    ).toBeInTheDocument();

    // Fix phone, select bKash -> shows instructions, account number, and requires reference
    await user.clear(screen.getByLabelText(/Mobile Number/i));
    await user.type(screen.getByLabelText(/Mobile Number/i), '01712345678');

    await user.click(screen.getByLabelText('bKash'));
    expect(screen.getByText(/01711-000222/)).toBeInTheDocument();
    expect(screen.getByText(/Advance Required: ৳200/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Place Order/i }));
    expect(
      await screen.findByText(/Transaction reference is required for bKash/i),
    ).toBeInTheDocument();

    // COD hides wallet extra instructions/reference
    await user.click(screen.getByLabelText('Cash on Delivery'));
    expect(screen.queryByLabelText(/Transaction Reference/i)).not.toBeInTheDocument();
  });

  it('reuses the same idempotencyKey on retry and navigates to order success & tracking', async () => {
    const user = userEvent.setup();
    const checkoutSpy = vi.spyOn(storeApi, 'checkout');

    window.localStorage.setItem(
      'merqo_storefront_cart_v1',
      JSON.stringify([{ variantId: 'var_prod_09_40', quantity: 1 }]),
    );

    setMockSimulation({ forceRateLimit: true });

    renderStorefront(['/checkout']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/Full Name/i), 'Rafiqul Islam');
    await user.type(screen.getByLabelText(/Mobile Number/i), '01712345678');
    await user.type(screen.getByLabelText(/Street Address/i), 'House 22, Banani');

    // First attempt fails with simulated RATE_LIMITED
    await user.click(screen.getByRole('button', { name: /Place Order/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Too many requests/i);
    });

    // Clear simulated rate limit and retry
    setMockSimulation({ forceRateLimit: false });
    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Thank you for your order/i })).toBeInTheDocument();
    });

    expect(checkoutSpy).toHaveBeenCalledTimes(2);
    const firstKey = checkoutSpy.mock.calls[0][0].idempotencyKey;
    const secondKey = checkoutSpy.mock.calls[1][0].idempotencyKey;
    expect(firstKey).toBeTruthy();
    expect(secondKey).toBe(firstKey);

    const trackLink = screen.getByRole('link', { name: 'Track your order' });
    expect(trackLink).toHaveAttribute('href', expect.stringContaining('/track?orderNumber='));

    checkoutSpy.mockRestore();
  });

  it('renders order tracking timeline with formatted dates and courier details', async () => {
    const user = userEvent.setup();
    renderStorefront(['/track']);

    await user.type(screen.getByLabelText('Order Number'), 'MRQ-2026-1042');
    await user.type(screen.getByLabelText('Phone Number'), '01712345678');
    await user.click(screen.getByRole('button', { name: 'Track' }));

    await waitFor(() => {
      expect(screen.getByText('Steadfast Courier')).toBeInTheDocument();
      expect(screen.getByText('SF-8829104')).toBeInTheDocument();
      expect(screen.getByText('20 Nov 2026')).toBeInTheDocument();
      expect(screen.getByText(/Strider Knit Runner/i)).toBeInTheDocument();
      expect(screen.getByText(/৳4,220/)).toBeInTheDocument();
    });
  });
});
