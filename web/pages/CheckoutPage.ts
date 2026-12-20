import { Page, Locator } from 'playwright';

export interface CheckoutSummaryItem {
  name: string;
  price: string;
}

export function parseCurrencyToCents(value: string): number {
  const normalized = value.trim();

  const match = normalized.match(
    /^(?:[A-Za-z ]+:\s*)?(-)?\$\s*(\d+)\.(\d{2})$/,
  );

  if (!match) {
    throw new Error(`Unable to parse currency value: ${value}`);
  }

  const sign = match[1] ? -1 : 1;

  return sign * (
    Number(match[2]) * 100 + Number(match[3])
  );
}

export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;
  readonly summaryItems: Locator;
  readonly summaryItemNames: Locator;
  readonly summaryItemPrices: Locator;
  readonly summarySubtotal: Locator;
  readonly summaryTax: Locator;
  readonly summaryTotal: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;
  readonly completeText: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.locator('#first-name');
    this.lastName = page.locator('#last-name');
    this.postalCode = page.locator('#postal-code');
    this.continueButton = page.locator('#continue');
    this.cancelButton = page.locator('#cancel');
    this.errorMessage = page.locator('[data-test="error"]');
    this.summaryItems = page.locator('.cart_item');
    this.summaryItemNames = page.locator('.cart_item .inventory_item_name');
    this.summaryItemPrices = page.locator('.cart_item .inventory_item_price');
    this.summarySubtotal = page.locator('.summary_subtotal_label');
    this.summaryTax = page.locator('.summary_tax_label');
    this.summaryTotal = page.locator('.summary_total_label');
    this.finishButton = page.locator('#finish');
    this.completeHeader = page.locator('.complete-header');
    this.completeText = page.locator('.complete-text');
  }

  async fillInfo(first: string, last: string, zip: string): Promise<void> {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
    await this.postalCode.fill(zip);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async getError(): Promise<string> {
    if (await this.errorMessage.count() === 0) return '';
    return (await this.errorMessage.textContent())?.trim() ?? '';
  }

  async getSummaryItems(): Promise<CheckoutSummaryItem[]> {
    const names = await this.summaryItemNames.allTextContents();
    const prices = await this.summaryItemPrices.allTextContents();

    if (names.length !== prices.length) {
      throw new Error(`Checkout summary has ${names.length} item names but ${prices.length} prices`);
    }

    return names.map((name, index) => ({
      name: name.trim(),
      price: prices[index].trim(),
    }));
  }

  async getSubtotal(): Promise<string> {
    return (await this.summarySubtotal.textContent())?.trim() ?? '';
  }

  async getTax(): Promise<string> {
    return (await this.summaryTax.textContent())?.trim() ?? '';
  }

  async getTotal(): Promise<string> {
    return (await this.summaryTotal.textContent())?.trim() ?? '';
  }

  async isOnStep1(): Promise<boolean> {
    return this.page.url().includes('/checkout-step-one');
  }

  async isOnStep2(): Promise<boolean> {
    return this.page.url().includes('/checkout-step-two');
  }

  async isOnComplete(): Promise<boolean> {
    return this.page.url().includes('/checkout-complete');
  }

  async getCompleteHeader(): Promise<string> {
    return (await this.completeHeader.textContent())?.trim() ?? '';
  }

  async getCompleteText(): Promise<string> {
    return (await this.completeText.textContent())?.trim() ?? '';
  }
}
