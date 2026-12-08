/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { ToastContainer } from './components/common/ToastContainer';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  handleRecover = () => {
    try {
      localStorage.removeItem('lumiere_jewelry_products_v1');
      localStorage.removeItem('lumiere_jewelry_cart_v1');
      localStorage.removeItem('lumiere_jewelry_orders_v2');
      localStorage.removeItem('lumiere_jewelry_discounts_v2');
      localStorage.removeItem('lumiere_jewelry_logs_v2');
      localStorage.removeItem('lumiere_jewelry_wishlist_v2');
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0D0D11] text-zinc-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#14141C] border border-[#D4AF37]/30 p-8 text-center space-y-4">
            <h1 className="text-2xl font-editorial text-white tracking-widest uppercase">LUMIÈRE</h1>
            <p className="text-sm text-zinc-400">
              Une interruption d&apos;affichage s&apos;est produite. Cliquez ci-dessous pour restaurer l&apos;expérience de la boutique.
            </p>
            <button
              onClick={this.handleRecover}
              className="px-6 py-3 bg-[#D4AF37] text-black text-xs font-semibold uppercase tracking-widest hover:bg-[#AA820A] transition-colors cursor-pointer"
            >
              Recharger la Boutique
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const AppContent: React.FC = () => {
  const { activePage } = useStore();

  const renderCurrentPage = () => {
    switch (activePage) {
      case 'accueil':
        return <HomePage />;
      case 'boutique':
        return <ShopPage />;
      case 'collections':
        return <CollectionsPage />;
      case 'fiche_produit':
        return <ProductDetailPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'suivi':
        return <OrderTrackingPage />;
      case 'a_propos':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage />;
    }
  };

  const isAdminWorkspace = activePage === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0D11] text-zinc-100 selection:bg-[#D4AF37]/30 selection:text-[#FFF8E7] overflow-x-clip">
      {!isAdminWorkspace && <Navbar />}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>
      {!isAdminWorkspace && <Footer />}
      <CartDrawer />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <StoreProvider>
        <AppContent />
      </StoreProvider>
    </AppErrorBoundary>
  );
}
