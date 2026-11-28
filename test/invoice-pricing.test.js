'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var pricing = require('../lib/pricing');
var invoice = require('../lib/invoice');

test('invoice matches the billed order total and HSN GST breakdown', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 640, qty: 1 }];
  var billed = pricing.computeTotals(items, '');
  var invoiced = invoice.computeInvoiceFigures({ items: items, coupon: '' });

  assert.deepEqual(
    { tax: invoiced.tax, cgst: invoiced.cgst, sgst: invoiced.sgst, total: invoiced.total },
    { tax: billed.tax, cgst: billed.cgst, sgst: billed.sgst, total: billed.total }
  );
  assert.equal(invoiced.rows[0].gstPercent, billed.lines[0].gstPercent);
});

test('SAVE10 invoice discount and GST match billed pricing', function () {
  var items = [
    { id: 1, name: 'Rice', hsn: '1006', price: 640, qty: 1 },
    { id: 4, name: 'Sunflower oil', hsn: '1512', price: 190, qty: 2 }
  ];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var invoiced = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });

  assert.equal(billed.subtotal, 1020);
  assert.equal(billed.discount, 102);
  assert.equal(billed.tax, 45.9);
  assert.equal(billed.total, 963.9);
  assert.equal(invoiced.subtotal, billed.subtotal);
  assert.equal(invoiced.tax, billed.tax);
  assert.equal(invoiced.discount, billed.discount);
  assert.equal(invoiced.total, billed.total);
  assert.deepEqual(invoiced.rows.map(function (row) { return row.lineTax; }), billed.lines.map(function (line) { return line.tax; }));
});

test('SAVE10 invoice honors the pricing maximum discount', function () {
  var items = [{ id: 5, name: 'Groundnut oil', hsn: '1508', price: 1120, qty: 2 }];
  var billed = pricing.computeTotals(items, 'SAVE10');
  var invoiced = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });

  assert.equal(billed.discount, 150);
  assert.equal(billed.tax, 104.5);
  assert.equal(billed.total, 2194.5);
  assert.equal(invoiced.tax, billed.tax);
  assert.equal(invoiced.discount, billed.discount);
  assert.equal(invoiced.total, billed.total);
});

test('invoice renders the billed HSN rate and CGST/SGST split', function () {
  var order = {
    id: 7,
    date: '01/01/2022',
    customer: 'Walk-in',
    paymentMode: 'cash',
    items: [{ name: 'Item', sku: 'ITEM-1', hsn: '1006', price: 100, qty: 1 }],
    coupon: '',
    total: 105
  };
  var figures = invoice.computeInvoiceFigures(order);
  var html = invoice.render(order);

  assert.equal(figures.tax, 5);
  assert.equal(figures.cgst, 2.5);
  assert.equal(figures.sgst, 2.5);
  assert.match(html, /5%/);
  assert.match(html, /GST Split:<\/strong><br>CGST: 2\.50<br>SGST: 2\.50/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹105\.00/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
  assert.match(html, /Taxable/);
  assert.match(html, /Discount/);
});
