import { When, Then } from '@cucumber/cucumber';
import { strict as assert } from 'node:assert';
import { CustomWorld } from '../world';
import { parseCurrencyToCents } from '../../pages/CheckoutPage';
import { assertCheckoutAmount } from '../support/checkoutAssertions';

const EXPECTED_CHECKOUT_ITEMS = [
  { name: 'Sauce Labs Backpack', priceCents: 2999 },
];
// Observed SauceDemo behaviour: displayed tax is consistent
// with 8% of the item subtotal, rounded to two decimal places.
// This is an observed test oracle, not a documented business requirement.
const SAUCEDEMO_TAX_RATE_PERCENT = 8;

When('the user proceeds to checkout', async function (this: CustomWorld) {
  await this.cartPage.checkout();
  await this.page.waitForURL('**/checkout-step-one.html');
  await this.checkoutPage.firstName.waitFor({ state: 'visible' });
});

When(
  'the user fills checkout information with first name {string}, last name {string}, postal code {string}',
  async function (this: CustomWorld, first: string, last: string, zip: string) {
    await this.checkoutPage.fillInfo(first, last, zip);
  },
);

When('the user continues to overview', async function (this: CustomWorld) {
  await this.checkoutPage.continue();
});

When('the user finishes the order', async function (this: CustomWorld) {
  await this.checkoutPage.finish();
});

Then('the order summary should match the selected items and calculated totals', async function (this: CustomWorld) {
  await this.page.waitForURL('**/checkout-step-two.html');
  await this.checkoutPage.summaryItems.first().waitFor({ state: 'visible' });

  const items = await this.checkoutPage.getSummaryItems();
  assert.equal(items.length, EXPECTED_CHECKOUT_ITEMS.length, 'Unexpected number of checkout summary items');
  assert.deepEqual(
    items.map((item) => item.name),
    EXPECTED_CHECKOUT_ITEMS.map((item) => item.name),
    'Checkout summary item names do not match the selected products',
  );

  const actualItemPrices = items.map((item) => parseCurrencyToCents(item.price));
  assert.deepEqual(
    actualItemPrices,
    EXPECTED_CHECKOUT_ITEMS.map((item) => item.priceCents),
    'Checkout summary item prices do not match the expected product prices',
  );

  const expectedSubtotal = EXPECTED_CHECKOUT_ITEMS.reduce((sum, item) => sum + item.priceCents, 0);
  const actualSubtotal = parseCurrencyToCents(await this.checkoutPage.getSubtotal());

  const expectedTax = Math.round((expectedSubtotal * SAUCEDEMO_TAX_RATE_PERCENT) / 100);
  const actualTax = parseCurrencyToCents(await this.checkoutPage.getTax());

  const expectedTotal = expectedSubtotal + expectedTax;
  const actualTotal = parseCurrencyToCents(await this.checkoutPage.getTotal());

  assertCheckoutAmount(
    actualSubtotal,
    expectedSubtotal,
    'Checkout subtotal does not equal the sum of item prices',
  );

  assertCheckoutAmount(
    actualTax,
    expectedTax,
    `Checkout tax does not match the expected ${SAUCEDEMO_TAX_RATE_PERCENT}% rate`,
  );

  assertCheckoutAmount(
    actualTotal,
    expectedTotal,
    'Checkout total does not equal subtotal plus tax',
  );
});

Then('the checkout error message should be {string}', async function (this: CustomWorld, expected: string) {
  await this.checkoutPage.errorMessage.waitFor({ state: 'visible' });
  const err = await this.checkoutPage.getError();
  assert.equal(err, expected);
  assert.equal(await this.checkoutPage.isOnStep1(), true, 'Invalid checkout information should keep the user on step one');
});


Then('the order confirmation should show {string}', async function (
  this: CustomWorld,
  expected: string,
) {
  await this.page.waitForURL('**/checkout-complete.html');

  await this.checkoutPage.completeHeader.waitFor({
    state: 'visible',
  });

  assert.equal(
    await this.checkoutPage.isOnComplete(),
    true,
    'User should be on the checkout completion page',
  );

  assert.equal(
    await this.checkoutPage.getCompleteHeader(),
    expected,
    'Checkout confirmation heading does not match',
  );

  assert.equal(
    await this.checkoutPage.getCompleteText(),
    'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
    'Checkout confirmation message does not match',
  );
});
