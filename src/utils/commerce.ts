import {
  CartItem,
  CheckoutFormState,
  CourierId,
  Order,
  OrderStatus,
  PaymentMethodId,
  Product,
  ProductFormInput,
  ShippingQuote,
  ShippingZone,
} from '../types/store';

export const FREE_INSTANT_SHIPPING_THRESHOLD = 1500000;

export const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  label: string;
  subtitle: string;
  badge: string;
}> = [
  {
    id: 'qris',
    label: 'QRIS Otomatis',
    subtitle: 'Pindai dengan semua e-wallet & mobile banking',
    badge: 'Verifikasi Instan',
  },
  {
    id: 'va-bca',
    label: 'BCA Virtual Account',
    subtitle: 'Konfirmasi otomatis tanpa unggah bukti transfer',
    badge: 'Otomatis',
  },
  {
    id: 'va-mandiri',
    label: 'Mandiri Virtual Account',
    subtitle: 'Livin’ by Mandiri atau ATM seluruh Indonesia',
    badge: 'Otomatis',
  },
  {
    id: 'ewallet-gopay',
    label: 'GoPay',
    subtitle: 'Notifikasi bayar langsung di aplikasi Gojek',
    badge: 'Instan',
  },
  {
    id: 'ewallet-ovo',
    label: 'OVO',
    subtitle: 'Potongan saldo langsung & konfirmasi otomatis',
    badge: 'Instan',
  },
];

const ZONE_BASE_RATES: Record<ShippingZone, number> = {
  'jakarta-pusat': 24000,
  'jakarta-selatan': 20000,
  'jakarta-barat': 28000,
  'jakarta-timur': 30000,
  'jakarta-utara': 32000,
  bodetabek: 45000,
  'luar-jabodetabek': 36000,
};

const DRIVER_POOL = [
  { name: 'Rizky Hidayat', plate: 'B 3912 FKR' },
  { name: 'Dedi Kurniawan', plate: 'B 6184 TYN' },
  { name: 'Budi Santoso', plate: 'B 4821 TXK' },
  { name: 'Agus Pratama', plate: 'B 1934 SZY' },
  { name: 'Wahyu Saputra', plate: 'B 2710 KLP' },
];

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(safe)
    .replace(/\s+/g, ' ');
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function calculateInstantShippingQuotes(
  zone: ShippingZone,
  subtotal: number,
  totalItems: number,
  options?: {
    freeShippingThreshold?: number;
    enabledCouriers?: Partial<Record<CourierId, boolean>>;
  }
): ShippingQuote[] {
  const base = ZONE_BASE_RATES[zone];
  const weightSurcharge = Math.max(0, totalItems - 2) * 5000;
  const threshold = options?.freeShippingThreshold ?? FREE_INSTANT_SHIPPING_THRESHOLD;
  const qualifiesFree = subtotal >= threshold;
  const enabled = options?.enabledCouriers;

  const filterEnabled = (quotes: ShippingQuote[]) => {
    if (!enabled) return quotes;
    const filtered = quotes.filter((q) => enabled[q.id] !== false);
    return filtered.length > 0 ? filtered : quotes;
  };

  if (zone === 'luar-jabodetabek') {
    const jnePrice = base + weightSurcharge;
    return [
      {
        id: 'jne-yes',
        providerName: 'JNE',
        serviceLabel: 'YES (Yakin Esok Sampai)',
        etaText: '1 hari kerja',
        isInstant: false,
        originalPrice: jnePrice,
        price: qualifiesFree ? 0 : jnePrice,
        freeEligible: qualifiesFree,
        note: 'Pengemasan kotak keras tahan lembap untuk kebaya & payet.',
      },
    ];
  }

  const gosendOriginal = base + weightSurcharge;
  const grabOriginal = base + 3000 + weightSurcharge;
  const lalamoveOriginal = base + 22000 + weightSurcharge;
  const jneOriginal = 22000 + weightSurcharge;

  const isBod = zone === 'bodetabek';

  return filterEnabled([
    {
      id: 'gosend-instant',
      providerName: 'GoSend',
      serviceLabel: 'Instant Courier',
      etaText: isBod ? '2–3 jam' : '1–2 jam',
      isInstant: true,
      originalPrice: gosendOriginal,
      price: qualifiesFree ? 0 : gosendOriginal,
      freeEligible: qualifiesFree,
      note: 'Jemput langsung dari butik Senopati, pelacakan kurir live.',
    },
    {
      id: 'grab-instant',
      providerName: 'GrabExpress',
      serviceLabel: 'Instant',
      etaText: isBod ? '2–3 jam' : '1–2 jam',
      isInstant: true,
      originalPrice: grabOriginal,
      price: qualifiesFree ? 0 : grabOriginal,
      freeEligible: qualifiesFree,
      note: 'Asuransi perlindungan produk hingga Rp 5.000.000.',
    },
    {
      id: 'lalamove-car',
      providerName: 'Lalamove',
      serviceLabel: 'Prioritas Mobil',
      etaText: isBod ? '1,5–2,5 jam' : '60–90 menit',
      isInstant: true,
      originalPrice: lalamoveOriginal,
      price: qualifiesFree ? Math.max(0, lalamoveOriginal - 25000) : lalamoveOriginal,
      freeEligible: qualifiesFree,
      note: 'Direkomendasikan untuk kebaya pengantin & kotak besar tanpa terlipat.',
    },
    {
      id: 'jne-yes',
      providerName: 'JNE',
      serviceLabel: 'YES (Esok Sampai)',
      etaText: '1 hari kerja',
      isInstant: false,
      originalPrice: jneOriginal,
      price: qualifiesFree ? 0 : jneOriginal,
      freeEligible: qualifiesFree,
      note: 'Alternatif terjadwal untuk pengiriman keesokan hari.',
    },
  ]);
}

export function calculateCartTotals(
  items: CartItem[],
  shippingFee: number = 0,
  uniqueCode: number = 0
): { itemCount: number; subtotal: number; shippingFee: number; uniqueCode: number; total: number } {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const safeShipping = Math.max(0, Math.round(shippingFee));
  const safeUnique = Math.max(0, Math.round(uniqueCode));
  return {
    itemCount,
    subtotal,
    shippingFee: safeShipping,
    uniqueCode: safeUnique,
    total: subtotal + safeShipping + safeUnique,
  };
}

export function validateCheckoutForm(form: CheckoutFormState): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!form.fullName.trim() || form.fullName.trim().length < 3) {
    errors.fullName = 'Nama lengkap penerima wajib diisi (minimal 3 karakter).';
  }
  const cleanPhone = form.phone.replace(/[\s\-+]/g, '');
  if (!/^0?8\d{8,12}$/.test(cleanPhone) && !/^628\d{8,12}$/.test(cleanPhone)) {
    errors.phone = 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 081234567890).';
  }
  if (!form.address.trim() || form.address.trim().length < 10) {
    errors.address = 'Alamat lengkap pengiriman wajib diisi (jalan, nomor, gedung/rumah).';
  }
  if (!form.district.trim()) {
    errors.district = 'Kecamatan atau kelurahan wajib diisi.';
  }
  if (!/^\d{5}$/.test(form.postalCode.trim())) {
    errors.postalCode = 'Kode pos harus terdiri dari 5 digit angka.';
  }
  return errors;
}

export function validateProductForm(input: ProductFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 3) {
    errors.name = 'Nama produk minimal 3 karakter.';
  }
  if (!input.sku.trim()) {
    errors.sku = 'Kode SKU wajib diisi.';
  }
  const price = Number(input.price);
  if (!input.price.trim() || Number.isNaN(price) || price <= 0) {
    errors.price = 'Harga jual harus berupa angka lebih dari 0.';
  }
  if (input.compareAtPrice.trim()) {
    const compare = Number(input.compareAtPrice);
    if (Number.isNaN(compare) || compare <= price) {
      errors.compareAtPrice = 'Harga coret harus lebih tinggi dari harga jual.';
    }
  }
  const stock = Number(input.stock);
  if (input.stock.trim() === '' || Number.isNaN(stock) || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Stok harus berupa bilangan bulat 0 atau lebih.';
  }
  if (!input.sizes.length) {
    errors.sizes = 'Pilih minimal satu ukuran yang tersedia.';
  }
  if (!input.fabric.trim()) {
    errors.fabric = 'Deskripsi bahan wajib diisi.';
  }
  if (!input.description.trim() || input.description.trim().length < 10) {
    errors.description = 'Deskripsi produk minimal 10 karakter.';
  }
  if (!input.imageUrl.trim()) {
    errors.imageUrl = 'Pilih foto katalog atau masukkan URL gambar.';
  }
  return errors;
}

export function generateOrderNumber(sequenceNumber: number, date: Date = new Date()): string {
  const year = date.getFullYear();
  const num = String(1043 + sequenceNumber).padStart(4, '0');
  return `SS-${year}-${num}`;
}

export function generateUniqueCode(seed: number): number {
  return 101 + (Math.abs(seed * 37) % 399);
}

export function generatePaymentReference(method: PaymentMethodId, orderNumber: string, phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-8).padStart(8, '0');
  const suffix = orderNumber.slice(-4);
  if (method === 'qris') return `QRIS-SS${suffix}-${digits.slice(-3)}`;
  if (method === 'va-bca') return `88012${digits}${suffix.slice(-2)}`;
  if (method === 'va-mandiri') return `89508${digits}${suffix.slice(-2)}`;
  return `${method.toUpperCase().replace('EWALLET-', '')}-${digits}`;
}

export function generateTrackingCode(courierId: CourierId, seed: number): string {
  const prefixMap: Record<CourierId, string> = {
    'gosend-instant': 'GS-INST',
    'grab-instant': 'GR-INST',
    'lalamove-car': 'LL-CAR',
    'jne-yes': 'JNE-YES',
  };
  const code = String(100000 + (Math.abs(seed * 7919) % 899999));
  return `${prefixMap[courierId]}-${code}`;
}

export function pickDriver(seed: number): { name: string; plate: string } {
  return DRIVER_POOL[Math.abs(seed) % DRIVER_POOL.length];
}

export function applyStockDeduction(products: Product[], items: CartItem[]): Product[] {
  const qtyByProduct = new Map<string, number>();
  for (const item of items) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }
  return products.map((product) => {
    const deducted = qtyByProduct.get(product.id);
    if (!deducted) return product;
    return {
      ...product,
      stock: Math.max(0, product.stock - deducted),
    };
  });
}

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  OrderStatus.PENDING_PAYMENT,
  OrderStatus.PAID_PROCESSING,
  OrderStatus.PICKUP,
  OrderStatus.IN_TRANSIT,
  OrderStatus.DELIVERED,
];

export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  const idx = ORDER_STATUS_SEQUENCE.indexOf(current);
  if (idx === -1 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return null;
  return ORDER_STATUS_SEQUENCE[idx + 1];
}

export function getNextStatusActionLabel(current: OrderStatus): string | null {
  switch (current) {
    case OrderStatus.PENDING_PAYMENT:
      return 'Verifikasi Lunas';
    case OrderStatus.PAID_PROCESSING:
      return 'Panggil Kurir Instan';
    case OrderStatus.PICKUP:
      return 'Tandai Dikirim';
    case OrderStatus.IN_TRANSIT:
      return 'Tandai Terkirim';
    default:
      return null;
  }
}

export function computeAdminMetrics(products: Product[], orders: Order[]) {
  const paidOrders = orders.filter((o) => o.status !== OrderStatus.PENDING_PAYMENT);
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const activeProducts = products.filter((p) => p.stock > 0).length;
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const pendingOrdersCount = orders.filter((o) => o.status === OrderStatus.PENDING_PAYMENT).length;
  const inTransitCount = orders.filter(
    (o) => o.status === OrderStatus.PICKUP || o.status === OrderStatus.IN_TRANSIT
  ).length;

  return {
    totalRevenue,
    totalOrders,
    paidOrdersCount: paidOrders.length,
    activeProducts,
    totalProducts: products.length,
    lowStockCount,
    outOfStockCount,
    pendingOrdersCount,
    inTransitCount,
  };
}
