import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { MangoRain } from './components/MangoRain';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Menu } from './pages/Menu';
import { Cart } from './pages/Cart';
import { YoupiCheckout } from './pages/YoupiCheckout';
import { OrderSuccess } from './pages/OrderSuccess';

function RequireCustomerAuth({
  children,
  allowGuestSkip = false,
}: {
  children: React.ReactElement;
  allowGuestSkip?: boolean;
}) {
  const { user, isLoading, guestSkipped } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <section className="menu-gradient flex min-h-[65vh] items-center justify-center px-5">
        <p className="text-sm font-extrabold text-[#075b35]">Checking your session...</p>
      </section>
    );
  }

  if (!user && !(allowGuestSkip && guestSkipped)) {
    const target = `${location.pathname}${location.search}`;
    const loginPath = !allowGuestSkip
      ? `/login?required=1&redirect=${encodeURIComponent(target || '/cart')}`
      : target && target !== '/'
        ? `/login?redirect=${encodeURIComponent(target)}`
        : '/login';
    return <Navigate to={loginPath} replace />;
  }

  return children;
}

export function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <MangoRain />
          <Navbar />
          <main>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <RequireCustomerAuth allowGuestSkip>
                    <Home />
                  </RequireCustomerAuth>
                }
              />
              <Route
                path="/menu"
                element={
                  <RequireCustomerAuth allowGuestSkip>
                    <Menu />
                  </RequireCustomerAuth>
                }
              />
              <Route
                path="/cart"
                element={
                  <RequireCustomerAuth>
                    <Cart />
                  </RequireCustomerAuth>
                }
              />
              <Route
                path="/youpi-checkout/:orderId"
                element={
                  <RequireCustomerAuth>
                    <YoupiCheckout />
                  </RequireCustomerAuth>
                }
              />
              <Route path="/order-success" element={<OrderSuccess />} />
              <Route path="/order-failed" element={<OrderSuccess />} />
              <Route path="/order-expired" element={<OrderSuccess />} />
              <Route path="/order-cancelled" element={<OrderSuccess />} />
              <Route
                path="*"
                element={
                  <RequireCustomerAuth allowGuestSkip>
                    <Home />
                  </RequireCustomerAuth>
                }
              />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <FloatingWhatsApp />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
