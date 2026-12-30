export enum ProductCategory {
  ALL = 'Semua',
  MODERN = 'Kebaya Modern',
  KUTUBARU = 'Kebaya Kutubaru',
  BRIDAL = 'Kebaya Pengantin',
  BROKAT = 'Kebaya Brokat',
  ENCIM = 'Kebaya Encim',
}

export type SizeOption = 'S' | 'M' | 'L' | 'XL';

export type ShippingZone =
  | 'jakarta-pusat'
  | 'jakarta-selatan'
  | 'jakarta-barat'
  | 'jakarta-timur'
  | 'jakarta-utara'
  | 'bodetabek'
  | 'luar-jabodetabek';

export type CourierId = 'gosend-instant' | 'grab-instant' | 'lalamove-car' | 'jne-yes';

export type PaymentMethodId = 'qris' | 'va-bca' | 'va-mandiri' | 'ewallet-gopay' | 'ewallet-ovo';

export enum OrderStatus {
  PENDING_PAYMENT = 'Menunggu Pembayaran',
  PAID_PROCESSING = 'Lunas & Diproses',
  PICKUP = 'Kurir Menjemput',
  IN_TRANSIT = 'Dalam Perjalanan',
  DELIVERED = 'Terkirim',
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, ProductCategory.ALL>;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sizes: SizeOption[];
  colorName: string;
  colorHex: string;
  fabric: string;
  careNote: string;
  description: string;
  imageUrl: string;
  badge?: string;
  featured?: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  category: Exclude<ProductCategory, ProductCategory.ALL>;
  price: number;
  size: SizeOption;
  colorName: string;
  colorHex: string;
  quantity: number;
  imageUrl: string;
  maxStock: number;
}

export interface ShippingQuote {
  id: CourierId;
  providerName: string;
  serviceLabel: string;
  etaText: string;
  isInstant: boolean;
  price: number;
  originalPrice: number;
  freeEligible: boolean;
  note: string;
}

export interface CustomerAddress {
  fullName: string;
  phone: string;
  address: string;
  district: string;
  zone: ShippingZone;
  postalCode: string;
  courierNote: string;
}

export interface PaymentDetails {
  method: PaymentMethodId;
  methodLabel: string;
  referenceCode: string;
  uniqueCode: number;
  paidAt?: string;
  verifiedAutomatically: boolean;
}

export interface DeliveryDetails {
  courierId: CourierId;
  providerName: string;
  serviceLabel: string;
  etaText: string;
  trackingCode: string;
  driverName?: string;
  driverPlate?: string;
  shippingFee: number;
  originalShippingFee: number;
  isFreeShipping: boolean;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  customer: CustomerAddress;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  uniqueCode: number;
  total: number;
  payment: PaymentDetails;
  delivery: DeliveryDetails;
  timeline: OrderTimelineEntry[];
}

export interface CheckoutFormState {
  fullName: string;
  phone: string;
  address: string;
  district: string;
  zone: ShippingZone;
  postalCode: string;
  courierNote: string;
}

export interface ProductFormInput {
  name: string;
  sku: string;
  category: Exclude<ProductCategory, ProductCategory.ALL>;
  price: string;
  compareAtPrice: string;
  stock: string;
  sizes: SizeOption[];
  colorName: string;
  colorHex: string;
  fabric: string;
  careNote: string;
  description: string;
  imageUrl: string;
  badge: string;
  featured: boolean;
}

export type AppView = 'home' | 'checkout' | 'tracking' | 'admin';

export interface StoreSettings {
  storeName: string;
  pickupAddress: string;
  operatingHours: string;
  whatsappSupport: string;
  freeShippingThreshold: number;
  autoVerifyPayments: boolean;
  enabledCouriers: Record<CourierId, boolean>;
}

export interface CustomerSummary {
  key: string;
  fullName: string;
  phone: string;
  district: string;
  zone: ShippingZone;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
  segment: 'VIP' | 'Reguler' | 'Baru';
  orders: Order[];
}

