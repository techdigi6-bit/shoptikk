import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  CartItem,
  CheckoutFormState,
  CourierId,
  Order,
  OrderStatus,
  PaymentMethodId,
} from '../types/store';
import { SHIPPING_ZONE_OPTIONS } from '../data/seed';
import {
  calculateCartTotals,
  calculateInstantShippingQuotes,
  formatRupiah,
  generateOrderNumber,
  generatePaymentReference,
  generateTrackingCode,
  generateUniqueCode,
  PAYMENT_METHODS,
  pickDriver,
  validateCheckoutForm,
} from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface CheckoutViewProps {
  items: CartItem[];
  existingOrdersCount: number;
  freeShippingThreshold?: number;
  enabledCouriers?: Partial<Record<CourierId, boolean>>;
  onBackToShop: () => void;
  onOrderCreated: (order: Order) => void;
  onOrderAutoPaid: (orderId: string) => void;
}

/** Deterministic crisp SVG QR matrix generated purely from reference text */
function DeterministicQrSvg({ seedText }: { seedText: string }) {
  const size = 21;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      hash ^= seedText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const isFinder = (r: number, c: number, tr: number, tc: number) => {
      const dr = r - tr;
      const dc = c - tc;
      if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
      if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
      if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
      return false;
    };

    const grid: boolean[][] = [];
    for (let r = 0; r < size; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c++) {
        const f1 = isFinder(r, c, 0, 0);
        const f2 = isFinder(r, c, 0, size - 7);
        const f3 = isFinder(r, c, size - 7, 0);
        if (f1 !== null) {
          row.push(f1);
        } else if (f2 !== null) {
          row.push(f2);
        } else if (f3 !== null) {
          row.push(f3);
        } else {
          hash ^= r * 31 + c * 17;
          hash = Math.imul(hash, 16777619);
          row.push(((hash >>> 0) % 100) < 48);
        }
      }
      grid.push(row);
    }
    return grid;
  }, [seedText]);

  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      className="w-44 h-44 bg-white border border-[#E5E3DC] p-2 mx-auto"
      role="img"
      aria-label={`Kode QRIS untuk pembayaran ${seedText}`}
    >
      <rect width={size + 2} height={size + 2} fill="#FFFFFF" />
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c + 1}
              y={r + 1}
              width={1}
              height={1}
              fill="#1F1D1B"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function CheckoutView({
  items,
  existingOrdersCount,
  freeShippingThreshold,
  enabledCouriers,
  onBackToShop,
  onOrderCreated,
  onOrderAutoPaid,
}: CheckoutViewProps) {
  const [form, setForm] = useState<CheckoutFormState>({
    fullName: '',
    phone: '',
    address: '',
    district: '',
    zone: 'jakarta-selatan',
    postalCode: '',
    courierNote: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedCourierId, setSelectedCourierId] = useState<CourierId>('gosend-instant');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodId>('qris');
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  const { itemCount, subtotal } = calculateCartTotals(items);
  const shippingQuotes = useMemo(
    () =>
      calculateInstantShippingQuotes(form.zone, subtotal, itemCount, {
        freeShippingThreshold,
        enabledCouriers,
      }),
    [form.zone, subtotal, itemCount, freeShippingThreshold, enabledCouriers]
  );

  // Ensure courier selection remains valid when zone or enabled couriers change
  useEffect(() => {
    if (shippingQuotes.length > 0 && !shippingQuotes.some((q) => q.id === selectedCourierId)) {
      setSelectedCourierId(shippingQuotes[0].id);
    }
  }, [shippingQuotes, selectedCourierId]);

  // Countdown timer for active automated payment gateway session
  useEffect(() => {
    if (!pendingOrder) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pendingOrder]);

  const activeQuote =
    shippingQuotes.find((q) => q.id === selectedCourierId) ?? shippingQuotes[0];
  const uniqueCode = useMemo(
    () => generateUniqueCode(existingOrdersCount + itemCount + 3),
    [existingOrdersCount, itemCount]
  );
  const totals = calculateCartTotals(items, activeQuote?.price ?? 0, uniqueCode);

  const updateField = <K extends keyof CheckoutFormState>(
    field: K,
    value: CheckoutFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorField = Object.keys(validationErrors)[0];
      document.getElementById(`checkout-${firstErrorField}`)?.focus();
      return;
    }

    const nowIso = new Date().toISOString();
    const orderNumber = generateOrderNumber(existingOrdersCount);
    const methodMeta =
      PAYMENT_METHODS.find((m) => m.id === selectedPayment) ?? PAYMENT_METHODS[0];
    const refCode = generatePaymentReference(selectedPayment, orderNumber, form.phone);
    const trackingCode = generateTrackingCode(activeQuote.id, existingOrdersCount + 11);
    const driver = pickDriver(existingOrdersCount + 2);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: nowIso,
      status: OrderStatus.PENDING_PAYMENT,
      customer: { ...form },
      items: [...items],
      subtotal: totals.subtotal,
      discount: 0,
      shippingFee: totals.shippingFee,
      uniqueCode: totals.uniqueCode,
      total: totals.total,
      payment: {
        method: selectedPayment,
        methodLabel: methodMeta.label,
        referenceCode: refCode,
        uniqueCode: totals.uniqueCode,
        verifiedAutomatically: false,
      },
      delivery: {
        courierId: activeQuote.id,
        providerName: activeQuote.providerName,
        serviceLabel: activeQuote.serviceLabel,
        etaText: activeQuote.etaText,
        trackingCode,
        driverName: driver.name,
        driverPlate: driver.plate,
        shippingFee: activeQuote.price,
        originalShippingFee: activeQuote.originalPrice,
        isFreeShipping: activeQuote.freeEligible && activeQuote.price < activeQuote.originalPrice,
      },
      timeline: [
        {
          status: OrderStatus.PENDING_PAYMENT,
          timestamp: nowIso,
          note: `Pesanan dibuat. Menunggu pembayaran otomatis melalui ${methodMeta.label}.`,
        },
      ],
    };

    onOrderCreated(newOrder);
    setPendingOrder(newOrder);
    setSecondsLeft(15 * 60);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyReference = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  const handleSimulateAutoVerify = () => {
    if (!pendingOrder) return;
    setIsVerifying(true);
    window.setTimeout(() => {
      setIsVerifying(false);
      onOrderAutoPaid(pendingOrder.id);
    }, 850);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  // Step 2: Automated Payment Verification Screen
  if (pendingOrder) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border border-[#E5E3DC] bg-white p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E3DC]">
            <div>
              <p className="text-xs font-medium text-[#625E58]">
                Pembayaran Otomatis · {pendingOrder.orderNumber}
              </p>
              <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#1F1D1B]">
                Selesaikan Pembayaran Anda
              </h1>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-[#8F6E3C] tabular-nums">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>Batas {mm}:{ss}</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="bg-[#FAFAF8] border border-[#E5E3DC] p-6 text-center">
              <p className="text-xs font-medium text-[#625E58] mb-3">
                {pendingOrder.payment.methodLabel}
              </p>

              {pendingOrder.payment.method === 'qris' ? (
                <>
                  <DeterministicQrSvg seedText={pendingOrder.payment.referenceCode} />
                  <p className="mt-3 text-xs text-[#625E58]">
                    Pindai menggunakan BCA Mobile, Livin’, GoPay, OVO, Dana, atau ShopeePay.
                  </p>
                </>
              ) : (
                <div className="py-6">
                  <CreditCard className="w-8 h-8 text-[#1B4D3E] mx-auto mb-3" aria-hidden="true" />
                  <p className="text-xs text-[#625E58]">Nomor Pembayaran / Virtual Account</p>
                  <p className="mt-2 font-mono text-xl font-semibold tracking-wider text-[#1F1D1B] tabular-nums">
                    {pendingOrder.payment.referenceCode}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleCopyReference(pendingOrder.payment.referenceCode)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#1F1D1B] bg-white border border-[#E5E3DC] hover:bg-[#F3F2EE] rounded-xl cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1B4D3E]" />
                    <span>Kode Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Kode ({pendingOrder.payment.referenceCode})</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-5">
              <div className="space-y-2.5 text-sm pb-5 border-b border-[#E5E3DC]">
                <div className="flex justify-between text-[#625E58]">
                  <span>Subtotal Produk</span>
                  <span className="tabular-nums text-[#1F1D1B]">
                    {formatRupiah(pendingOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#625E58]">
                  <span>
                    {pendingOrder.delivery.providerName} {pendingOrder.delivery.serviceLabel}
                  </span>
                  <span className="tabular-nums text-[#1F1D1B]">
                    {pendingOrder.shippingFee === 0
                      ? 'Gratis'
                      : formatRupiah(pendingOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-[#625E58]">
                  <span>Kode Unik Verifikasi</span>
                  <span className="tabular-nums text-[#1F1D1B]">
                    {formatRupiah(pendingOrder.uniqueCode)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E5E3DC] text-base font-semibold text-[#1F1D1B]">
                  <span>Total Bayar</span>
                  <span className="tabular-nums">{formatRupiah(pendingOrder.total)}</span>
                </div>
              </div>

              <div className="text-xs text-[#625E58] space-y-1">
                <p className="font-medium text-[#1F1D1B]">Pengiriman ke:</p>
                <p>
                  {pendingOrder.customer.fullName} · {pendingOrder.customer.phone}
                </p>
                <p>
                  {pendingOrder.customer.address}, {pendingOrder.customer.district},{' '}
                  {pendingOrder.customer.postalCode}
                </p>
              </div>

              <button
                type="button"
                disabled={isVerifying}
                onClick={handleSimulateAutoVerify}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-70 transition-colors rounded-xl cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                {isVerifying
                  ? 'Memverifikasi Pembayaran...'
                  : 'Verifikasi Pembayaran Otomatis'}
              </button>
              <p className="text-xs text-[#625E58] leading-relaxed">
                Setelah pembayaran terverifikasi otomatis, stok produk langsung terpotong dan
                kurir instan ({pendingOrder.delivery.providerName}) otomatis dijadwalkan untuk penjemputan.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart safeguard
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-semibold text-[#1F1D1B]">
          Belum ada produk di tas belanja
        </h1>
        <p className="mt-2 text-sm text-[#625E58]">
          Tambahkan kebaya pilihan Anda terlebih dahulu untuk melanjutkan ke checkout dan
          pengiriman instan.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="mt-6 px-6 py-3 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-xl cursor-pointer"
        >
          Kembali ke Koleksi
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm text-[#625E58] hover:text-[#1F1D1B] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Koleksi</span>
      </button>

      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1D1B] tracking-tight mb-8">
        Checkout &amp; Pengiriman Instan
      </h1>

      <form onSubmit={handleSubmitOrder} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping form, courier selection, payment method */}
        <div className="lg:col-span-7 space-y-10">
          {/* 1. Alamat Penerima */}
          <section className="bg-white border border-[#E5E3DC] p-6 sm:p-8">
            <h2 className="font-serif text-xl font-semibold text-[#1F1D1B] pb-4 border-b border-[#E5E3DC]">
              1. Alamat Pengiriman
            </h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="checkout-fullName"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Nama Lengkap Penerima *
                </label>
                <input
                  id="checkout-fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Contoh: Ratna Wijaya"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.fullName ? 'border-red-600' : 'border-[#E5E3DC]'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Nomor WhatsApp *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="081234567890"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.phone ? 'border-red-600' : 'border-[#E5E3DC]'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Alamat Lengkap *
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="Nama jalan, nomor rumah/gedung, RT/RW, lantai atau unit apartemen"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.address ? 'border-red-600' : 'border-[#E5E3DC]'
                  }`}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-zone"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Area Pengiriman *
                </label>
                <select
                  id="checkout-zone"
                  value={form.zone}
                  onChange={(e) => updateField('zone', e.target.value as CheckoutFormState['zone'])}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E5E3DC] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] cursor-pointer"
                >
                  {SHIPPING_ZONE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="checkout-district"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Kecamatan / Kelurahan *
                </label>
                <input
                  id="checkout-district"
                  type="text"
                  value={form.district}
                  onChange={(e) => updateField('district', e.target.value)}
                  placeholder="Contoh: Kebayoran Baru"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.district ? 'border-red-600' : 'border-[#E5E3DC]'
                  }`}
                />
                {errors.district && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.district}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-postalCode"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Kode Pos *
                </label>
                <input
                  id="checkout-postalCode"
                  type="text"
                  maxLength={5}
                  value={form.postalCode}
                  onChange={(e) => updateField('postalCode', e.target.value.replace(/\D/g, ''))}
                  placeholder="12190"
                  className={`w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border rounded-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    errors.postalCode ? 'border-red-600' : 'border-[#E5E3DC]'
                  }`}
                />
                {errors.postalCode && (
                  <p className="mt-1 text-xs text-red-700" role="alert">
                    {errors.postalCode}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-courierNote"
                  className="block text-xs font-medium text-[#1F1D1B] mb-1.5"
                >
                  Patokan Kurir (Opsional)
                </label>
                <input
                  id="checkout-courierNote"
                  type="text"
                  value={form.courierNote}
                  onChange={(e) => updateField('courierNote', e.target.value)}
                  placeholder="Contoh: Pagar kayu coklat sebelah kafe"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAF8] border border-[#E5E3DC] rounded-sm focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                />
              </div>
            </div>
          </section>

          {/* 2. Integrasi Pengiriman Instan */}
          <section className="bg-white border border-[#E5E3DC] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5E3DC]">
              <h2 className="font-serif text-xl font-semibold text-[#1F1D1B]">
                2. Pilih Kurir Pengiriman Instan
              </h2>
              <Truck className="w-5 h-5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Pilihan layanan kurir">
              {shippingQuotes.map((quote) => {
                const selected = activeQuote.id === quote.id;
                return (
                  <label
                    key={quote.id}
                    className={`flex items-start justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#1B4D3E] bg-[#1B4D3E]/[0.04]'
                        : 'border-[#E5E3DC] bg-[#FAFAF8] hover:border-[#1F1D1B]/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="courier"
                        value={quote.id}
                        checked={selected}
                        onChange={() => setSelectedCourierId(quote.id)}
                        className="mt-1 accent-[#1B4D3E]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#1F1D1B]">
                          {quote.providerName} · {quote.serviceLabel}
                        </p>
                        <p className="text-xs text-[#625E58] mt-0.5">
                          Estimasi {quote.etaText} · {quote.note}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-sm font-semibold text-[#1F1D1B] tabular-nums">
                        {quote.price === 0 ? 'Gratis' : formatRupiah(quote.price)}
                      </span>
                      {quote.freeEligible && quote.price < quote.originalPrice && (
                        <span className="block text-xs text-[#8A857D] line-through tabular-nums">
                          {formatRupiah(quote.originalPrice)}
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Pembayaran Otomatis */}
          <section className="bg-white border border-[#E5E3DC] p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E5E3DC]">
              <h2 className="font-serif text-xl font-semibold text-[#1F1D1B]">
                3. Metode Pembayaran Otomatis
              </h2>
              <ShieldCheck className="w-5 h-5 text-[#1B4D3E] shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Metode pembayaran otomatis">
              {PAYMENT_METHODS.map((method) => {
                const selected = selectedPayment === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex items-center justify-between gap-4 p-4 border rounded-sm cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#1B4D3E] bg-[#1B4D3E]/[0.04]'
                        : 'border-[#E5E3DC] bg-[#FAFAF8] hover:border-[#1F1D1B]/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={selected}
                        onChange={() => setSelectedPayment(method.id)}
                        className="mt-1 accent-[#1B4D3E]"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#1F1D1B]">{method.label}</p>
                        <p className="text-xs text-[#625E58] mt-0.5">{method.subtitle}</p>
                      </div>
                    </div>
                    <span className="text-xs text-[#1B4D3E] font-medium whitespace-nowrap shrink-0">
                      {method.badge}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Sticky order summary */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 bg-white border border-[#E5E3DC] p-6 sm:p-8 space-y-6">
            <h2 className="font-serif text-xl font-semibold text-[#1F1D1B] pb-4 border-b border-[#E5E3DC]">
              Ringkasan Pesanan
            </h2>

            <ul className="divide-y divide-[#E5E3DC] max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="py-3 flex gap-3.5">
                  <div className="w-14 h-18 bg-[#F3F2EE] border border-[#E5E3DC] shrink-0 overflow-hidden">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover object-top"
                      fallbackLabel={item.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1F1D1B] truncate">{item.name}</p>
                    <p className="text-xs text-[#625E58] mt-0.5">
                      Ukuran {item.size} · {item.quantity} potong
                    </p>
                  </div>
                  <span className="text-sm font-medium text-[#1F1D1B] tabular-nums whitespace-nowrap">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="pt-4 border-t border-[#E5E3DC] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#625E58]">
                <span>Subtotal ({itemCount} item)</span>
                <span className="tabular-nums text-[#1F1D1B]">{formatRupiah(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#625E58]">
                <span>
                  {activeQuote.providerName} {activeQuote.serviceLabel}
                </span>
                <span className="tabular-nums text-[#1F1D1B]">
                  {totals.shippingFee === 0 ? 'Gratis' : formatRupiah(totals.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-[#625E58]">
                <span>Kode Unik Otomatis</span>
                <span className="tabular-nums text-[#1F1D1B]">{formatRupiah(totals.uniqueCode)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E5E3DC] text-base font-semibold text-[#1F1D1B]">
                <span>Total Pembayaran</span>
                <span className="tabular-nums">{formatRupiah(totals.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 text-sm font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] transition-colors rounded-xl cursor-pointer"
            >
              Buat Pesanan &amp; Bayar Sekarang
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
