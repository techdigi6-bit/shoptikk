import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyStockDeduction,
  calculateCartTotals,
  calculateInstantShippingQuotes,
  computeAdminMetrics,
  formatRupiah,
  FREE_INSTANT_SHIPPING_THRESHOLD,
  generateOrderNumber,
  generatePaymentReference,
  generateTrackingCode,
  getNextOrderStatus,
  validateCheckoutForm,
  validateProductForm,
} from './commerce';
import { CartItem, OrderStatus, ProductCategory } from '../types/store';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/seed';

const sampleCart: CartItem[] = [
  {
    productId: 'kb-001',
    sku: 'SS-MRN-001',
    name: 'Kebaya Ratih Zamrud',
    category: ProductCategory.MODERN,
    price: 1280000,
    size: 'M',
    colorName: 'Hijau Zamrud',
    colorHex: '#1B4D3E',
    quantity: 1,
    imageUrl: '/test.jpg',
    maxStock: 14,
  },
];

test('formatRupiah formats Indonesian currency without decimals', () => {
  const formatted = formatRupiah(1280000);
  assert.match(formatted, /1\.280\.000/);
  assert.match(formatted, /Rp/);
});

test('calculateCartTotals computes itemCount, subtotal, shipping, uniqueCode, and total', () => {
  const totals = calculateCartTotals(
    [
      ...sampleCart,
      { ...sampleCart[0], productId: 'kb-002', price: 500000, quantity: 2 },
    ],
    28000,
    145
  );
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.subtotal, 2280000);
  assert.equal(totals.total, 2308145);
});

test('calculateInstantShippingQuotes applies free instant shipping above threshold', () => {
  const below = calculateInstantShippingQuotes('jakarta-selatan', 900000, 1);
  const gosendBelow = below.find((q) => q.id === 'gosend-instant');
  assert.ok(gosendBelow && gosendBelow.price > 0 && !gosendBelow.freeEligible);

  const above = calculateInstantShippingQuotes(
    'jakarta-selatan',
    FREE_INSTANT_SHIPPING_THRESHOLD,
    2
  );
  const gosendAbove = above.find((q) => q.id === 'gosend-instant');
  assert.ok(gosendAbove && gosendAbove.price === 0 && gosendAbove.freeEligible);
  const lalamoveAbove = above.find((q) => q.id === 'lalamove-car');
  assert.ok(lalamoveAbove && lalamoveAbove.price < lalamoveAbove.originalPrice);
});

test('calculateInstantShippingQuotes restricts outside Jabodetabek to JNE YES', () => {
  const quotes = calculateInstantShippingQuotes('luar-jabodetabek', 500000, 1);
  assert.equal(quotes.length, 1);
  assert.equal(quotes[0].id, 'jne-yes');
  assert.equal(quotes[0].isInstant, false);
});

test('validateCheckoutForm rejects empty fields and accepts valid Indonesian address', () => {
  const invalidErrors = validateCheckoutForm({
    fullName: '',
    phone: '123',
    address: 'Jl. A',
    district: '',
    zone: 'jakarta-selatan',
    postalCode: '12',
    courierNote: '',
  });
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.address);
  assert.ok(invalidErrors.district);
  assert.ok(invalidErrors.postalCode);

  const validErrors = validateCheckoutForm({
    fullName: 'Dewi Lestari',
    phone: '081234567890',
    address: 'Jl. Kemang Raya No. 45 RT 04 RW 02',
    district: 'Mampang Prapatan',
    zone: 'jakarta-selatan',
    postalCode: '12730',
    courierNote: 'Rumah pagar hitam',
  });
  assert.deepEqual(validErrors, {});
});

test('validateProductForm enforces positive price, compareAtPrice > price, and non-negative integer stock', () => {
  const invalid = validateProductForm({
    name: 'A',
    sku: '',
    category: ProductCategory.MODERN,
    price: '100000',
    compareAtPrice: '90000',
    stock: '2.5',
    sizes: [],
    colorName: 'Hitam',
    colorHex: '#000000',
    fabric: '',
    careNote: '',
    description: 'Pendek',
    imageUrl: '',
    badge: '',
    featured: false,
  });
  assert.ok(invalid.name);
  assert.ok(invalid.sku);
  assert.ok(invalid.compareAtPrice);
  assert.ok(invalid.stock);
  assert.ok(invalid.sizes);
  assert.ok(invalid.fabric);
  assert.ok(invalid.description);
  assert.ok(invalid.imageUrl);
});

test('applyStockDeduction lowers product stock without going negative', () => {
  const updated = applyStockDeduction(INITIAL_PRODUCTS, [
    { ...sampleCart[0], quantity: 20 },
  ]);
  const item = updated.find((p) => p.id === 'kb-001');
  assert.equal(item?.stock, 0);
});

test('generateOrderNumber, tracking code, and payment references are deterministic', () => {
  const orderNo = generateOrderNumber(0, new Date('2026-12-28T00:00:00.000Z'));
  assert.equal(orderNo, 'SS-2026-1043');
  assert.match(generateTrackingCode('gosend-instant', 12), /^GS-INST-\d{6}$/);
  assert.match(generatePaymentReference('va-bca', orderNo, '081234567890'), /^88012\d+$/);
});

test('getNextOrderStatus transitions cleanly through fulfillment lifecycle', () => {
  assert.equal(getNextOrderStatus(OrderStatus.PENDING_PAYMENT), OrderStatus.PAID_PROCESSING);
  assert.equal(getNextOrderStatus(OrderStatus.PAID_PROCESSING), OrderStatus.PICKUP);
  assert.equal(getNextOrderStatus(OrderStatus.PICKUP), OrderStatus.IN_TRANSIT);
  assert.equal(getNextOrderStatus(OrderStatus.IN_TRANSIT), OrderStatus.DELIVERED);
  assert.equal(getNextOrderStatus(OrderStatus.DELIVERED), null);
});

test('computeAdminMetrics counts revenue from paid orders and flags low stock', () => {
  const metrics = computeAdminMetrics(INITIAL_PRODUCTS, INITIAL_ORDERS);
  assert.equal(metrics.totalOrders, 2);
  assert.equal(metrics.paidOrdersCount, 2);
  assert.equal(metrics.totalRevenue, INITIAL_ORDERS[0].total + INITIAL_ORDERS[1].total);
  assert.equal(metrics.lowStockCount, 2);
});
