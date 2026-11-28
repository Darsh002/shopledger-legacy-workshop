'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('inventory allows an order for exactly all sellable stock', function () {
  var products = [{ id: 1, name: 'Rice', stock: 5, reserved: 2 }];
  var result = inventory.check(products, [{ id: 1, qty: 3 }]);

  assert.equal(result.ok, true);
});

test('inventory rejects duplicate order lines whose combined quantity exceeds stock', function () {
  var products = [{ id: 1, name: 'Rice', stock: 5, reserved: 0 }];
  var result = inventory.check(products, [
    { id: 1, qty: 3 },
    { id: 1, qty: 3 }
  ]);

  assert.equal(result.ok, false);
  assert.match(result.msg, /5 sellable available/);
});

test('order cancellation restores deducted stock once and keeps reservations', function () {
  var db = {
    products: [{ id: 1, name: 'Rice', stock: 7, reserved: 2 }],
    orders: [{ id: 1001, status: 'completed', paymentMode: 'cash', items: [{ id: 1, qty: 3 }] }],
    customers: []
  };

  var result = orders.cancel(db, 1001, 'Customer changed mind');
  var duplicateCancel = orders.cancel(db, 1001, 'Second attempt');

  assert.equal(result.ok, true);
  assert.equal(duplicateCancel.ok, false);
  assert.deepEqual(db.products, [{ id: 1, name: 'Rice', stock: 10, reserved: 2 }]);
});
