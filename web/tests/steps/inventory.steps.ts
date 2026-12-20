import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { strict as assert } from 'node:assert';
import { CustomWorld } from '../world';

// SauceDemo's standard catalogue has 6 products. Checking the count before
// checking order stops an empty list (for example a broken locator) from
// passing as "sorted".
const EXPECTED_PRODUCT_COUNT = 6;

function assertFullProductList(values: string[], what: string): void {
  assert.equal(
    values.length,
    EXPECTED_PRODUCT_COUNT,
    `Expected ${EXPECTED_PRODUCT_COUNT} product ${what} before checking their order, but found ${values.length}`,
  );
}

When('the user sorts products by {string}', async function (this: CustomWorld, sort: string) {
  await this.inventoryPage.sortBy(sort);
});

Then('the selected sort option should be {string}', async function (this: CustomWorld, expected: string) {
  assert.equal(await this.inventoryPage.getSelectedSort(), expected, 'The sort dropdown does not show the chosen option');
});

Then('the inventory should list exactly these products:', async function (this: CustomWorld, table: DataTable) {
  const expected = table.hashes();
  const names = await this.inventoryPage.getItemNames();
  const prices = await this.inventoryPage.getItemPrices();

  assert.deepEqual(
    names,
    expected.map((row) => row.name),
    'Inventory product names do not match the expected catalogue',
  );
  assert.deepEqual(
    prices,
    expected.map((row) => row.price),
    'Inventory product prices do not match the expected catalogue',
  );
});

Then('every product should show a visible name, price and add to cart button', async function (this: CustomWorld) {
  const count = await this.inventoryPage.itemCount();
  assert.equal(count, EXPECTED_PRODUCT_COUNT, `Expected ${EXPECTED_PRODUCT_COUNT} product cards, but found ${count}`);

  for (let i = 0; i < count; i += 1) {
    const card = await this.inventoryPage.getItemCard(i);
    assert.ok(card.nameVisible, `Product ${i + 1} name is not visible`);
    assert.ok(card.name.length > 0, `Product ${i + 1} has an empty name`);
    assert.ok(card.priceVisible, `Product ${i + 1} (${card.name}) price is not visible`);
    assert.match(card.price, /^\$\d+\.\d{2}$/, `Product ${i + 1} (${card.name}) price is not in $0.00 format: "${card.price}"`);
    assert.ok(card.addToCartVisible, `Product ${i + 1} (${card.name}) has no visible Add to cart button`);
  }
});

Then('product names should be in ascending order', async function (this: CustomWorld) {
  const names = await this.inventoryPage.getItemNames();
  assertFullProductList(names, 'names');
  const sorted = [...names].sort((a, b) => a.localeCompare(b));
  assert.deepEqual(names, sorted, 'Product names are not in A to Z order');
});

Then('product names should be in descending order', async function (this: CustomWorld) {
  const names = await this.inventoryPage.getItemNames();
  assertFullProductList(names, 'names');
  const sorted = [...names].sort((a, b) => b.localeCompare(a));
  assert.deepEqual(names, sorted, 'Product names are not in Z to A order');
});

Then('product prices should be in ascending order', async function (this: CustomWorld) {
  const prices = await this.inventoryPage.getItemPrices();
  assertFullProductList(prices, 'prices');
  const nums = prices.map((p) => parseFloat(p.replace('$', '')));
  const sorted = [...nums].sort((a, b) => a - b);
  assert.deepEqual(nums, sorted, 'Product prices are not in low to high order');
});

Then('product prices should be in descending order', async function (this: CustomWorld) {
  const prices = await this.inventoryPage.getItemPrices();
  assertFullProductList(prices, 'prices');
  const nums = prices.map((p) => parseFloat(p.replace('$', '')));
  const sorted = [...nums].sort((a, b) => b - a);
  assert.deepEqual(nums, sorted, 'Product prices are not in high to low order');
});
