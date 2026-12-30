import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateCustomersFromOrders,
  buildRevenueSeries,
  computeAverageOrderValue,
  computeCourierStats,
  computeInventoryStats,
  ordersToCsv,
  productsToCsv,
} from './admin';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/seed';
import { OrderStatus } from '../types/store';

test('computeInventoryStats returns total units, total value, and average price', () => {
  const stats = computeInventoryStats(INITIAL_PRODUCTS);
  assert.ok(stats.totalUnits > 0);
  assert.ok(stats.totalInventoryValue > 0);
  assert.equal(stats.featuredCount, 4);
  assert.ok(stats.averagePrice > 500000);
});

test('computeAverageOrderValue ignores pending payment orders', () => {
  const withPending = [
    ...INITIAL_ORDERS,
    {
      ...INITIAL_ORDERS[0],
      id: 'pending-1',
      status: OrderStatus.PENDING_PAYMENT,
      total: 9999999,
    },
  ];
  const expected = Math.round((INITIAL_ORDERS[0].total + INITIAL_ORDERS[1].total) / 2);
  assert.equal(computeAverageOrderValue(withPending), expected);
});

test('buildRevenueSeries groups paid orders into 7-day timeline', () => {
  const series = buildRevenueSeries(INITIAL_ORDERS, 7, new Date('2026-12-28T12:00:00.000Z'));
  assert.equal(series.length, 7);
  const today = series[series.length - 1];
  assert.equal(today.dateKey, '2026-12-28');
  assert.equal(today.ordersCount, 1);
  assert.equal(today.revenue, INITIAL_ORDERS[0].total);
});

test('aggregateCustomersFromOrders groups repeat orders and assigns segment', () => {
  const duplicateOrder = {
    ...INITIAL_ORDERS[0],
    id: 'ord-dup',
    orderNumber: 'SS-2026-1099',
  };
  const customers = aggregateCustomersFromOrders([INITIAL_ORDERS[0], duplicateOrder, INITIAL_ORDERS[1]]);
  assert.equal(customers.length, 2);
  assert.equal(customers[0].fullName, 'Nadia Kusuma');
  assert.equal(customers[0].ordersCount, 2);
  assert.equal(customers[0].segment, 'VIP');
});

test('computeCourierStats tracks total and active shipments per courier', () => {
  const stats = computeCourierStats(INITIAL_ORDERS);
  assert.equal(stats['gosend-instant'].count, 1);
  assert.equal(stats['gosend-instant'].active, 1);
  assert.equal(stats['lalamove-car'].count, 1);
  assert.equal(stats['lalamove-car'].active, 0);
});

test('productsToCsv and ordersToCsv produce valid quoted CSV rows', () => {
  const pCsv = productsToCsv(INITIAL_PRODUCTS.slice(0, 2));
  assert.match(pCsv, /^SKU,Nama Produk,Kategori/);
  assert.equal(pCsv.split('\n').length, 3);

  const oCsv = ordersToCsv(INITIAL_ORDERS);
  assert.match(oCsv, /^No\. Pesanan,Tanggal,Pelanggan/);
  assert.equal(oCsv.split('\n').length, 3);
});
