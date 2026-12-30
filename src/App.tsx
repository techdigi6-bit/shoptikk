import { useEffect, useState } from 'react';
import {
  AppView,
  CartItem,
  Order,
  OrderStatus,
  Product,
  SizeOption,
  StoreSettings,
} from './types/store';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from './data/seed';
import { applyStockDeduction, getNextOrderStatus } from './utils/commerce';
import { DEFAULT_STORE_SETTINGS } from './utils/admin';
import {
  loadCart,
  loadOrders,
  loadProducts,
  loadSettings,
  saveCart,
  saveOrders,
  saveProducts,
  saveSettings,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

function resolveViewFromHash(): AppView {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === '/admin' || hash === 'admin') return 'admin';
  if (hash === '/lacak' || hash === 'tracking') return 'tracking';
  if (hash === '/checkout') return 'checkout';
  return 'home';
}

export default function App() {
  const [view, setView] = useState<AppView>(() => resolveViewFromHash());
  const [products, setProducts] = useState<Product[]>(() => loadProducts(INITIAL_PRODUCTS));
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders(INITIAL_ORDERS));
  const [settings, setSettings] = useState<StoreSettings>(() =>
    loadSettings(DEFAULT_STORE_SETTINGS)
  );

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [focusedOrderNumber, setFocusedOrderNumber] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync URL hash <-> active view so #/admin works as a true standalone portal
  useEffect(() => {
    const onHashChange = () => {
      setView(resolveViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Sync state changes to localStorage
  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const setHashForView = (target: AppView) => {
    const hashMap: Record<AppView, string> = {
      home: '#/',
      checkout: '#/checkout',
      tracking: '#/lacak',
      admin: '#/admin',
    };
    if (window.location.hash !== hashMap[target]) {
      window.history.pushState(null, '', hashMap[target]);
    }
  };

  const handleNavigate = (target: AppView, anchor?: string) => {
    setView(target);
    setHashForView(target);
    if (target === 'home' && anchor) {
      window.setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: Product, size: SizeOption, quantity: number) => {
    if (product.stock <= 0) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.size === size
      );
      if (idx >= 0) {
        const next = [...prev];
        const updatedQty = Math.min(product.stock, next[idx].quantity + quantity);
        next[idx] = { ...next[idx], quantity: updatedQty, maxStock: product.stock };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          category: product.category,
          price: product.price,
          size,
          colorName: product.colorName,
          colorHex: product.colorHex,
          quantity: Math.min(product.stock, quantity),
          imageUrl: product.imageUrl,
          maxStock: product.stock,
        },
      ];
    });
    showToast(`${product.name} (${size}) ditambahkan ke tas belanja.`);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultSize: SizeOption = product.sizes.includes('M')
      ? 'M'
      : product.sizes[0] ?? 'M';
    handleAddToCart(product, defaultSize, 1);
    setCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, size: SizeOption, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId || item.size !== size) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(item.maxStock, nextQty) };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const handleRemoveCartItem = (productId: string, size: SizeOption) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const handleOrderCreated = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
  };

  const handleOrderAutoPaid = (orderId: string) => {
    const nowIso = new Date().toISOString();
    let paidOrderNumber = '';
    let orderItems: CartItem[] = [];

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        paidOrderNumber = order.orderNumber;
        orderItems = order.items;
        return {
          ...order,
          status: OrderStatus.PAID_PROCESSING,
          payment: {
            ...order.payment,
            paidAt: nowIso,
            verifiedAutomatically: true,
          },
          timeline: [
            ...order.timeline,
            {
              status: OrderStatus.PAID_PROCESSING,
              timestamp: nowIso,
              note: `Pembayaran otomatis melalui ${order.payment.methodLabel} terverifikasi. Pesanan sedang dikemas untuk penjemputan ${order.delivery.providerName}.`,
            },
          ],
        };
      })
    );

    if (orderItems.length > 0) {
      setProducts((prev) => applyStockDeduction(prev, orderItems));
    }

    if (paidOrderNumber) {
      setFocusedOrderNumber(paidOrderNumber);
      handleNavigate('tracking');
      showToast(`Pembayaran pesanan ${paidOrderNumber} terverifikasi otomatis.`);
    }
  };

  const handleAddProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
    showToast(`Produk "${product.name}" berhasil ditambahkan ke katalog.`);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast(`Perubahan pada "${updated.name}" telah disimpan.`);
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    if (target) {
      showToast(`Produk "${target.name}" telah dihapus.`);
    }
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const nowIso = new Date().toISOString();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextStatus = getNextOrderStatus(order.status);
        if (!nextStatus) return order;

        const noteByStatus: Record<OrderStatus, string> = {
          [OrderStatus.PENDING_PAYMENT]: 'Menunggu pembayaran.',
          [OrderStatus.PAID_PROCESSING]: 'Pembayaran dikonfirmasi admin. Pesanan sedang disiapkan.',
          [OrderStatus.PICKUP]: `Kurir ${order.delivery.providerName} ${order.delivery.driverName ?? ''} (${order.delivery.driverPlate ?? ''}) menjemput paket di butik.`,
          [OrderStatus.IN_TRANSIT]: `Paket sedang dalam perjalanan menuju ${order.customer.district}.`,
          [OrderStatus.DELIVERED]: `Paket telah diterima oleh ${order.customer.fullName}.`,
        };

        return {
          ...order,
          status: nextStatus,
          payment:
            order.status === OrderStatus.PENDING_PAYMENT
              ? { ...order.payment, paidAt: nowIso, verifiedAutomatically: true }
              : order.payment,
          timeline: [
            ...order.timeline,
            {
              status: nextStatus,
              timestamp: nowIso,
              note: noteByStatus[nextStatus],
            },
          ],
        };
      })
    );
    showToast('Status pesanan & pengiriman berhasil diperbarui.');
  };

  const handleSaveSettings = (next: StoreSettings) => {
    setSettings(next);
    showToast('Pengaturan toko berhasil disimpan & disinkronkan.');
  };

  const handleResetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
    setSettings(DEFAULT_STORE_SETTINGS);
    showToast('Seluruh data demo telah dikembalikan ke kondisi awal.');
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Completely separate standalone Admin Portal (no storefront Navbar/Footer)
  if (view === 'admin') {
    return (
      <>
        <AdminDashboard
          products={products}
          orders={orders}
          settings={settings}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onAdvanceOrderStatus={handleAdvanceOrderStatus}
          onSaveSettings={handleSaveSettings}
          onResetDemoData={handleResetDemoData}
          onReturnToStore={() => handleNavigate('home')}
        />
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            style={{ fontFamily: 'var(--font-admin)' }}
            className="fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 text-xs font-semibold text-white bg-slate-900 border border-slate-700 shadow-lg rounded-md"
          >
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  // Customer-facing luxury boutique Storefront
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1F1D1B]">
      <Navbar
        currentView={view}
        cartCount={totalCartCount}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {view === 'home' && (
          <>
            <HeroSection
              onExplore={() => handleNavigate('home', 'koleksi')}
              onTrackOrder={() => handleNavigate('tracking')}
            />
            <ProductCatalog
              products={products}
              onSelectProduct={(p) => setSelectedProduct(p)}
              onQuickAdd={handleQuickAdd}
            />
          </>
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={cart}
            existingOrdersCount={orders.length}
            freeShippingThreshold={settings.freeShippingThreshold}
            enabledCouriers={settings.enabledCouriers}
            onBackToShop={() => handleNavigate('home', 'koleksi')}
            onOrderCreated={handleOrderCreated}
            onOrderAutoPaid={handleOrderAutoPaid}
          />
        )}

        {view === 'tracking' && (
          <OrderTrackingView
            orders={orders}
            initialOrderNumber={focusedOrderNumber}
            onContinueShopping={() => handleNavigate('home', 'koleksi')}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={handleNavigate} />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        freeShippingThreshold={settings.freeShippingThreshold}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-5 z-[60] max-w-sm px-4 py-3 text-sm font-medium text-white bg-[#1F1D1B] border border-white/10 shadow-lg rounded-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
