const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 7, sku: 'SKU-7', name: 'Rice', hsn: '1006', price: 100, stock, reserved };
}

// Match the line shape constructed by routes/orders.js.
function line(p, qty) {
  return { id: p.id, sku: p.sku, name: p.name, hsn: p.hsn, price: p.price, qty };
}

for (const [stock, reserved] of [[1, 0], [4, 3]]) {
  for (const [qty, expected] of [[1, true], [2, false], [0, true]]) {
    test(`CURRENT BEHAVIOUR: stock ${stock}, reserved ${reserved}, qty ${qty}`, () => {
      const p = product(stock, reserved);
      assert.equal(inventory.getSellableStock(p), 1);
      assert.equal(inventory.check([p], [line(p, qty)]).ok, expected);
    });
  }
}

test('CURRENT BEHAVIOUR: cancelling a pending order restores stock once', () => {
  const p = product(4, 1);
  const items = [line(p, 2)];
  const db = { products: [p], orders: [{ id: 1, status: 'pending', items }] };
  const state = () => ({ stock: p.stock, reserved: p.reserved });
  assert.deepEqual(state(), { stock: 4, reserved: 1 });
  assert.equal(inventory.check(db.products, items).ok, true);
  inventory.reserve(db.products, items);
  assert.deepEqual(state(), { stock: 2, reserved: 1 });
  assert.equal(orders.cancel(db, 1).ok, true);
  assert.equal(db.orders[0].status, 'cancelled');
  assert.deepEqual(state(), { stock: 4, reserved: 1 });
  assert.equal(orders.cancel(db, 1).ok, false);
  assert.deepEqual(state(), { stock: 4, reserved: 1 });
});

test('Exact sellable quantity is allowed but excess is rejected', () => {
  const p = product(4, 3);
  assert.equal(inventory.check([p], [line(p, 1)]).ok, true);
  assert.equal(inventory.check([p], [line(p, 2)]).ok, false);
  assert.equal(inventory.check([p], [line(p, 1), line(p, 1)]).ok, false);
});

test('Cancellation restores physical stock once without changing reservations', () => {
  const p = product(4, 1);
  const items = [line(p, 2)];
  const db = { products: [p], orders: [{ id: 1, status: 'pending', items }] };
  inventory.reserve(db.products, items);
  assert.equal(p.stock, 2);
  assert.equal(orders.cancel(db, 1).ok, true);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 4, reserved: 1 });
  assert.equal(orders.cancel(db, 1).ok, false);
  assert.deepEqual({ stock: p.stock, reserved: p.reserved }, { stock: 4, reserved: 1 });
});
