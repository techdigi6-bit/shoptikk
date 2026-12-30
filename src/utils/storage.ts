import { CartItem, Order, Product, StoreSettings } from '../types/store';

const STORAGE_KEYS = {
  products: 'sari_sutera_products_v1',
  cart: 'sari_sutera_cart_v1',
  orders: 'sari_sutera_orders_v1',
  settings: 'sari_sutera_settings_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

function normalizeImageUrl(url: string): string {
  return url.startsWith('/src/assets/images/')
    ? url.replace('/src/assets/images/', '/images/')
    : url;
}

export function loadProducts(fallback: Product[]): Product[] {
  const data = safeRead<Product[]>(STORAGE_KEYS.products, fallback);
  if (!Array.isArray(data) || data.length === 0) return fallback;
  return data.map((product) => ({
    ...product,
    imageUrl: normalizeImageUrl(product.imageUrl),
  }));
}

export function saveProducts(products: Product[]): void {
  safeWrite(STORAGE_KEYS.products, products);
}

export function loadCart(): CartItem[] {
  const data = safeRead<CartItem[]>(STORAGE_KEYS.cart, []);
  if (!Array.isArray(data)) return [];
  return data.map((item) => ({
    ...item,
    imageUrl: normalizeImageUrl(item.imageUrl),
  }));
}

export function saveCart(cart: CartItem[]): void {
  safeWrite(STORAGE_KEYS.cart, cart);
}

export function loadOrders(fallback: Order[]): Order[] {
  const data = safeRead<Order[]>(STORAGE_KEYS.orders, fallback);
  if (!Array.isArray(data)) return fallback;
  return data.map((order) => ({
    ...order,
    items: Array.isArray(order.items)
      ? order.items.map((item) => ({
          ...item,
          imageUrl: normalizeImageUrl(item.imageUrl),
        }))
      : [],
  }));
}

export function saveOrders(orders: Order[]): void {
  safeWrite(STORAGE_KEYS.orders, orders);
}

export function loadSettings(fallback: StoreSettings): StoreSettings {
  const data = safeRead<Partial<StoreSettings>>(STORAGE_KEYS.settings, fallback);
  return {
    ...fallback,
    ...data,
    enabledCouriers: {
      ...fallback.enabledCouriers,
      ...(data?.enabledCouriers ?? {}),
    },
  };
}

export function saveSettings(settings: StoreSettings): void {
  safeWrite(STORAGE_KEYS.settings, settings);
}
