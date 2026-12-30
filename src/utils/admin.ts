import {
  CourierId,
  CustomerSummary,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';
import { FREE_INSTANT_SHIPPING_THRESHOLD } from './commerce';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'Sari & Sutera',
  pickupAddress: 'Jl. Senopati No. 42, Kebayoran Baru, Jakarta Selatan 12190',
  operatingHours: 'Senin–Sabtu, 09.00–19.00 WIB',
  whatsappSupport: '08118889042',
  freeShippingThreshold: FREE_INSTANT_SHIPPING_THRESHOLD,
  autoVerifyPayments: true,
  enabledCouriers: {
    'gosend-instant': true,
    'grab-instant': true,
    'lalamove-car': true,
    'jne-yes': true,
  },
};

export interface RevenuePoint {
  dateKey: string;
  label: string;
  revenue: number;
  ordersCount: number;
}

export function computeInventoryStats(products: Product[]) {
  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const totalInventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
  const featuredCount = products.filter((p) => p.featured).length;
  const averagePrice =
    products.length > 0
      ? Math.round(products.reduce((sum, p) => sum + p.price, 0) / products.length)
      : 0;
  return { totalUnits, totalInventoryValue, featuredCount, averagePrice };
}

export function computeAverageOrderValue(orders: Order[]): number {
  const paid = orders.filter((o) => o.status !== OrderStatus.PENDING_PAYMENT);
  if (paid.length === 0) return 0;
  const total = paid.reduce((sum, o) => sum + o.total, 0);
  return Math.round(total / paid.length);
}

export function buildRevenueSeries(orders: Order[], days: number = 7, now: Date = new Date()): RevenuePoint[] {
  const result: RevenuePoint[] = [];
  const formatter = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric' });
  const paidOrders = orders.filter((o) => o.status !== OrderStatus.PENDING_PAYMENT);

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);

    let revenue = 0;
    let ordersCount = 0;
    for (const order of paidOrders) {
      const orderDay = new Date(order.createdAt);
      if (Number.isNaN(orderDay.getTime())) continue;
      if (orderDay.toISOString().slice(0, 10) === key) {
        revenue += order.total;
        ordersCount += 1;
      }
    }

    result.push({
      dateKey: key,
      label: formatter.format(d),
      revenue,
      ordersCount,
    });
  }
  return result;
}

export function aggregateCustomersFromOrders(orders: Order[]): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();

  for (const order of orders) {
    const normalizedPhone = order.customer.phone.replace(/\D/g, '') || order.customer.fullName.toLowerCase();
    const existing = map.get(normalizedPhone);
    const isPaid = order.status !== OrderStatus.PENDING_PAYMENT;

    if (!existing) {
      map.set(normalizedPhone, {
        key: normalizedPhone,
        fullName: order.customer.fullName,
        phone: order.customer.phone,
        district: order.customer.district,
        zone: order.customer.zone,
        ordersCount: 1,
        totalSpent: isPaid ? order.total : 0,
        lastOrderAt: order.createdAt,
        segment: 'Baru',
        orders: [order],
      });
    } else {
      existing.ordersCount += 1;
      if (isPaid) existing.totalSpent += order.total;
      if (order.createdAt > existing.lastOrderAt) {
        existing.lastOrderAt = order.createdAt;
        existing.district = order.customer.district;
        existing.zone = order.customer.zone;
      }
      existing.orders.push(order);
    }
  }

  return Array.from(map.values())
    .map((customer) => ({
      ...customer,
      segment: (customer.totalSpent >= 2500000 || customer.ordersCount >= 3
        ? 'VIP'
        : customer.ordersCount >= 2 || customer.totalSpent >= 1200000
        ? 'Reguler'
        : 'Baru') as CustomerSummary['segment'],
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent);
}

export function computeCourierStats(orders: Order[]): Record<CourierId, { count: number; active: number; totalFee: number }> {
  const stats: Record<CourierId, { count: number; active: number; totalFee: number }> = {
    'gosend-instant': { count: 0, active: 0, totalFee: 0 },
    'grab-instant': { count: 0, active: 0, totalFee: 0 },
    'lalamove-car': { count: 0, active: 0, totalFee: 0 },
    'jne-yes': { count: 0, active: 0, totalFee: 0 },
  };
  for (const order of orders) {
    const entry = stats[order.delivery.courierId];
    if (!entry) continue;
    entry.count += 1;
    entry.totalFee += order.delivery.originalShippingFee;
    if (order.status === OrderStatus.PICKUP || order.status === OrderStatus.IN_TRANSIT) {
      entry.active += 1;
    }
  }
  return stats;
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function productsToCsv(products: Product[]): string {
  const header = ['SKU', 'Nama Produk', 'Kategori', 'Harga', 'Harga Coret', 'Stok', 'Ukuran', 'Warna', 'Bahan'];
  const rows = products.map((p) =>
    [
      p.sku,
      p.name,
      p.category,
      p.price,
      p.compareAtPrice ?? '',
      p.stock,
      p.sizes.join('/'),
      p.colorName,
      p.fabric,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [header.join(','), ...rows].join('\n');
}

export function ordersToCsv(orders: Order[]): string {
  const header = ['No. Pesanan', 'Tanggal', 'Pelanggan', 'WhatsApp', 'Area', 'Kurir', 'Resi', 'Pembayaran', 'Status', 'Total'];
  const rows = orders.map((o) =>
    [
      o.orderNumber,
      o.createdAt,
      o.customer.fullName,
      o.customer.phone,
      o.customer.district,
      `${o.delivery.providerName} ${o.delivery.serviceLabel}`,
      o.delivery.trackingCode,
      o.payment.methodLabel,
      o.status,
      o.total,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [header.join(','), ...rows].join('\n');
}
