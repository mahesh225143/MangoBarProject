import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { MangoRain } from './components/MangoRain';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Menu } from './pages/Menu';
import { Cart } from './pages/Cart';
import { YoupiCheckout } from './pages/YoupiCheckout';
import { OrderSuccess } from './pages/OrderSuccess';

export function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <MangoRain />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/youpi-checkout/:orderId" element={<YoupiCheckout />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/order-failed" element={<OrderSuccess />} />
            <Route path="/order-expired" element={<OrderSuccess />} />
            <Route path="/order-cancelled" element={<OrderSuccess />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
        <CartDrawer />
        <FloatingWhatsApp />
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
