const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// Saved order lines carry HSN but normally omit gstRate.
const cases = [
  {
    name: '#1001 mixed 5% and 12% without coupon', coupon: '',
    items: [
      { id: 1, name: 'Rice', price: 640, qty: 1, hsn: '1006' },
      { id: 6, name: 'Ghee', price: 450, qty: 1, hsn: '0405' }
    ],
    invoice: { subtotal: 1090, discount: 0, tax: 86, total: 1176, rates: [5, 12] },
    checkout: { subtotal: 1090, discount: 0, tax: 86, total: 1176 }
  },
  {
    name: '#1002 SAVE10', coupon: 'SAVE10',
    items: [
      { id: 1, name: 'Rice', price: 640, qty: 1, hsn: '1006' },
      { id: 8, name: 'Tea', price: 140, qty: 1, hsn: '0902' }
    ],
    invoice: { subtotal: 780, discount: 78, tax: 51.48, total: 753.48, rates: [5, 18] },
    checkout: { subtotal: 780, discount: 78, tax: 51.48, total: 753.48 }
  },
  {
    name: '#1004 SAVE10 capped at ₹150 at checkout', coupon: 'SAVE10',
    items: [{ id: 5, name: 'Oil', price: 1120, qty: 2, hsn: '1508' }],
    invoice: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, rates: [5] },
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: '#1008 all 18% without coupon', coupon: '',
    items: [
      { id: 8, name: 'Tea', price: 140, qty: 1, hsn: '0902' },
      { id: 12, name: 'Sherbet', price: 180, qty: 2, hsn: '2106' }
    ],
    invoice: { subtotal: 500, discount: 0, tax: 90, total: 590, rates: [18, 18] },
    checkout: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

function amounts(value) {
  const { subtotal, discount, tax, total } = value;
  return { subtotal, discount, tax, total };
}

for (const example of cases) {
  test(`CURRENT BEHAVIOUR: ${example.name}`, () => {
    const printed = invoice.computeInvoiceFigures(example);
    const billed = pricing.computeTotals(example.items, example.coupon);
    const { rates, ...expectedAmounts } = example.invoice;
    assert.deepEqual(amounts(printed), expectedAmounts);
    assert.deepEqual(printed.rows.map(row => row.gstPercent), rates);
    assert.deepEqual(amounts(billed), example.checkout);
  });
}

test('Invoice matches checkout amounts and per-line GST', () => {
  for (const example of cases) {
    const printed = invoice.computeInvoiceFigures(example);
    const billed = pricing.computeTotals(example.items, example.coupon);
    assert.deepEqual(amounts(printed), amounts(billed), example.name);
    assert.equal(printed.cgst, billed.cgst, example.name);
    assert.equal(printed.sgst, billed.sgst, example.name);
    assert.deepEqual(
      printed.rows.map(row => [row.gstPercent, row.lineTax]),
      billed.lines.map(line => [line.gstPercent, line.tax]),
      example.name
    );
  }
});
