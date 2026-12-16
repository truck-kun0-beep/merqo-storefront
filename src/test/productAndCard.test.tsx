import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProductCard } from '../components/ProductCard';
import { resetMockState } from '../mocks/handler';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import { renderStorefront } from './testUtils';

describe('Product cards, badges, prices, variants, and quantity limits', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMockState();
    vi.stubEnv('VITE_STORE_MOCKS', '1');
  });

  it('renders price, struck-through compare price, % OFF, and status badges', () => {
    render(
      <MemoryRouter>
        <div className="grid grid-cols-2">
          <ProductCard
            product={{
              id: 'p1',
              slug: 'test-runner',
              name: 'Test Runner',
              image: { url: 'data:image/svg+xml,test', thumbUrl: 'data:image/svg+xml,test' },
              priceFrom: 3490,
              compareAtPriceFrom: 4200,
              discountPercent: 17,
              badges: ['SALE', 'NEW', 'LOW_STOCK'],
              category: { name: 'Running', slug: 'running' },
            }}
          />
          <ProductCard
            product={{
              id: 'p2',
              slug: 'sold-out-shoe',
              name: 'Sold Out Shoe',
              image: { url: 'data:image/svg+xml,test', thumbUrl: 'data:image/svg+xml,test' },
              priceFrom: 2500,
              compareAtPriceFrom: null,
              discountPercent: null,
              badges: ['SOLD_OUT'],
              category: { name: 'Sneakers', slug: 'sneakers' },
            }}
          />
        </div>
      </MemoryRouter>,
    );

    expect(screen.getByText('৳3,490')).toBeInTheDocument();
    expect(screen.getByText('৳4,200')).toHaveClass('line-through');
    expect(screen.getByText('17% OFF')).toBeInTheDocument();
    expect(screen.getByText('Sale')).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('Low stock')).toBeInTheDocument();
    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });

  it('disables sold-out sizes, updates SKU on size selection, and enforces maxQuantity', async () => {
    const user = userEvent.setup();
    renderStorefront(['/products/strider-knit-runner']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Strider Knit Runner' })).toBeInTheDocument();
    });

    // Size 45 is sold out on Strider Knit Runner
    const size45Btn = screen.getByRole('button', { name: /45/i });
    expect(size45Btn).toBeDisabled();
    expect(size45Btn).toHaveTextContent('Sold out');

    // Size 42 is low stock with maxQuantity = 2
    const size42Btn = screen.getByRole('button', { name: '42' });
    await user.click(size42Btn);
    expect(screen.getByText('SKU: STR-09-42')).toBeInTheDocument();
    expect(screen.getByText(/Only 2 left in this size/i)).toBeInTheDocument();

    const incBtn = screen.getByRole('button', { name: 'Increase quantity' });
    await user.click(incBtn);
    expect(screen.getByTestId('product-quantity')).toHaveTextContent('2');
    expect(incBtn).toBeDisabled();

    // Switching to size 41 (maxQuantity = 10) re-enables increment
    await user.click(screen.getByRole('button', { name: '41' }));
    expect(screen.getByText('SKU: STR-09-41')).toBeInTheDocument();
    expect(incBtn).not.toBeDisabled();
  });

  it('submits a product review and displays pending approval message', async () => {
    const user = userEvent.setup();
    renderStorefront(['/products/strider-knit-runner']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Strider Knit Runner' })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText('Your Name'), 'Nadia Rahman');
    await user.type(screen.getByLabelText('Review'), 'Great cushioning for morning walks.');
    await user.click(screen.getByRole('button', { name: 'Submit Review' }));

    await waitFor(() => {
      expect(screen.getByText(/pending approval/i)).toBeInTheDocument();
    });
  });
});
