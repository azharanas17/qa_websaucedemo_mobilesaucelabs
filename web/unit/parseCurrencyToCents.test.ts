// Unit tests for the currency parser that the checkout scenario relies on.
// The checkout scenario compares subtotal, tax and total in integer cents, so
// if this parser misreads a label (drops the cents, accepts a malformed price,
// or ignores the dollars) the scenario's own oracle is wrong. These tests pin
// its behaviour against the exact label formats SauceDemo shows.
//
// Run with: npm run test:web:unit
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { parseCurrencyToCents } from '../pages/CheckoutPage';

test('parses bare item prices into cents', () => {
  assert.equal(parseCurrencyToCents('$29.99'), 2999);
  assert.equal(parseCurrencyToCents('$7.99'), 799);
  assert.equal(parseCurrencyToCents('$0.05'), 5);
});

test('parses SauceDemo summary labels, ignoring the label text', () => {
  assert.equal(parseCurrencyToCents('Item total: $29.99'), 2999);
  assert.equal(parseCurrencyToCents('Tax: $2.40'), 240);
  assert.equal(parseCurrencyToCents('Total: $32.39'), 3239);
});

test('keeps cent precision where floating-point maths would drift', () => {
  // 4.35 * 100 is 434.99999999999994 in floating point.
  assert.equal(parseCurrencyToCents('$4.35'), 435);
  assert.equal(parseCurrencyToCents('$1.15'), 115);
});

test('trims surrounding whitespace and handles negative amounts', () => {
  assert.equal(parseCurrencyToCents('  Total: $32.39  '), 3239);
  assert.equal(parseCurrencyToCents('-$1.00'), -100);
});

test('rejects values that are not exact dollar-and-cent amounts', () => {
  for (const bad of ['', '29.99', '$29', '$29.9', '$29.999', '$29,99', 'Total: ', 'Total: $abc']) {
    assert.throws(() => parseCurrencyToCents(bad), /Unable to parse currency value/, `should reject "${bad}"`);
  }
});
