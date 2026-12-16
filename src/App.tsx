import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CartProvider } from './context/CartContext';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionPage } from './pages/CollectionPage';
import { CollectionsIndexPage } from './pages/CollectionsIndexPage';
import { HomePage } from './pages/HomePage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { NotFoundPage, PolicyPage } from './pages/PolicyPage';
import { ProductPage } from './pages/ProductPage';
import { SearchPage } from './pages/SearchPage';
import { TrackOrderPage } from './pages/TrackOrderPage';

function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

export function StorefrontRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/collections" element={<CollectionsIndexPage />} />
        <Route path="/collections/:slug" element={<CollectionPage />} />
        <Route path="/products" element={<SearchPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/products/:slug" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />
        <Route path="/track" element={<TrackOrderPage />} />
        <Route path="/policies/shipping" element={<PolicyPage kind="shipping" />} />
        <Route path="/policies/returns" element={<PolicyPage kind="returns" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  const queryClient = createAppQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <CartProvider>
          <StorefrontRoutes />
        </CartProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
