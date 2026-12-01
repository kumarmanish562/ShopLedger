'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, hsn, price, qty) {
  return { id, name, sku: 'SKU-' + id, hsn, gstRate: null, price, qty };
}

function figures(items, coupon) {
  // Saved order lines have HSN but no explicit GST rate; null exercises the
  // configured HSN slab resolution used by checkout and invoice.
  return {
    invoice: invoice.computeInvoiceFigures({ items, coupon }),
    checkout: pricing.computeTotals(items, coupon)
  };
}

function summary(result) {
  return {
    subtotal: result.subtotal,
    discount: result.discount,
    tax: result.tax,
    cgst: result.cgst,
    sgst: result.sgst,
    total: result.total,
    gstPercentByLine: result.rows.map((row) => row.gstPercent)
  };
}

test('CURRENT BEHAVIOUR: #1001 style mixed 5% and 12% slabs match checkout figures', () => {
  const items = [
    line(1, 'Rice', '1006', 640, 1),
    line(6, 'Ghee', '0405', 450, 1)
  ];
  const result = figures(items, '');

  assert.deepEqual(summary(result.invoice), {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176,
    gstPercentByLine: [5, 12]
  });
  assert.deepEqual({ tax: result.checkout.tax, total: result.checkout.total, rates: result.checkout.lines.map((row) => row.gstPercent) }, {
    tax: 86,
    total: 1176,
    rates: [5, 12]
  });
});

test('CURRENT BEHAVIOUR: #1002 style SAVE10 order applies discount before GST', () => {
  const items = [
    line(1, 'Rice', '1006', 640, 1),
    line(4, 'Sunflower oil', '1512', 190, 2)
  ];
  const result = figures(items, 'SAVE10');

  assert.deepEqual(summary(result.invoice), {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    gstPercentByLine: [5, 5]
  });
  assert.deepEqual({ discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total }, {
    discount: 102,
    tax: 45.9,
    total: 963.9
  });
});

test('CURRENT BEHAVIOUR: #1004 style SAVE10 on 2240 honors the 150 discount cap', () => {
  const items = [line(5, 'Groundnut oil', '1508', 1120, 2)];
  const result = figures(items, 'SAVE10');

  assert.deepEqual(summary(result.invoice), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    gstPercentByLine: [5]
  });
  assert.deepEqual({ discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total }, {
    discount: 150,
    tax: 104.5,
    total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008 style all-18% no-coupon order matches checkout totals', () => {
  const items = [
    line(8, 'Tea', '0902', 140, 1),
    line(12, 'Kokum concentrate', '2106', 180, 2)
  ];
  const result = figures(items, '');

  assert.deepEqual(summary(result.invoice), {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    gstPercentByLine: [18, 18]
  });
  assert.deepEqual({ tax: result.checkout.tax, total: result.checkout.total }, {
    tax: 90,
    total: 590
  });
});

test('EXPECTED BEHAVIOUR: capped coupon and HSN GST produce the same invoice and checkout figures', () => {
  const items = [line(5, 'Groundnut oil', '1508', 1120, 2)];
  const result = figures(items, 'SAVE10');

  assert.deepEqual(summary(result.invoice), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    gstPercentByLine: [5]
  });
  assert.deepEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    total: result.invoice.total
  }, {
    subtotal: result.checkout.subtotal,
    discount: result.checkout.discount,
    tax: result.checkout.tax,
    total: result.checkout.total
  });
});
