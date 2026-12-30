const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };
}

function customerDb() {
  return {
    customers: [{ id: 1, name: 'Meera', openingBalance: 0, totalBilled: 2432.01,
      totalSettled: 1200, balance: 1232.01 }],
    settlements: [], nextSettlementId: 501
  };
}

function ids(db, filters) {
  return orders.list(db, filters).map(order => order.id);
}

test('CURRENT BEHAVIOUR: default order sorts by calendar date', () => {
  assert.deepEqual(ids(orderDb()), [1, 2, 3]);
});

test('CURRENT BEHAVIOUR: ISO from filter uses calendar dates', () => {
  assert.deepEqual(ids(orderDb(), { from: '2022-03-01' }), [1]);
});

test('CURRENT BEHAVIOUR: ISO to filter uses calendar dates', () => {
  assert.deepEqual(ids(orderDb(), { to: '2022-02-28' }), [2, 3]);
});

test('CURRENT BEHAVIOUR: normalizeDateKey returns day-first strings', () => {
  assert.equal(dates.normalizeDateKey(' 2022-03-15 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement updates balance', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, 500);
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('CURRENT BEHAVIOUR: string settlement updates totalSettled numerically', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlements are rejected', () => {
  for (const amount of [0, -1]) {
    const db = customerDb();
    const before = structuredClone(db);
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, before);
  }
});

test('CURRENT BEHAVIOUR: non-numeric settlement is rejected', () => {
  const db = customerDb();
  const before = structuredClone(db);
  const result = ledger.recordSettlement(db, 1, 'abc');
  assert.equal(result.ok, false);
  assert.deepEqual(db, before);
});

test('Orders sort newest first and filter inclusive calendar dates', () => {
  const db = orderDb();
  assert.deepEqual(ids(db), [1, 2, 3]);
  assert.deepEqual(ids(db, { from: '2022-03-01' }), [1]);
  assert.deepEqual(ids(db, { to: '2022-02-28' }), [2, 3]);
  assert.deepEqual(ids(db, { from: '2022-01-30', to: '2022-03-15' }), [1, 2]);
});

test('String settlement updates the balance numerically', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
});

test('Invalid settlement amounts leave the ledger unchanged', () => {
  for (const amount of [0, -1, 'abc', '', ' ', Infinity, null, true]) {
    const db = customerDb();
    const before = structuredClone(db);
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, before);
  }
});
