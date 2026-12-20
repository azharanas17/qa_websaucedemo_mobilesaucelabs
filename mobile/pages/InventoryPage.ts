import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  constructor(driver: any) {
    super(driver);
  }

  async isDisplayed(): Promise<boolean> {
    try {
      await this.driver.$("//*[@text='PRODUCTS']").waitForExist({ timeout: 15000 });
      return true;
    } catch (e) {
      return false;
    }
  }

  async openCart(): Promise<void> {
    const el = await this.driver.$("//*[@content-desc='test-Cart']");
    await el.waitForExist({ timeout: 10000 });
    await el.click();
  }

  private readonly cartSelector = "//*[@content-desc='test-Cart']";

  // Returns the number on the cart badge, or 0 when the cart icon has no badge.
  // Errors are not swallowed: if the cart icon itself cannot be found, or the
  // driver session has failed, this throws instead of reporting an empty cart,
  // so a broken locator or a dead session cannot pass as "no badge".
  async getCartBadgeCount(): Promise<number> {
    const cart = await this.driver.$(this.cartSelector);
    await cart.waitForExist({ timeout: 10000 });

    const labels = await this.driver.$$(`${this.cartSelector}//android.widget.TextView`);
    for (const label of labels) {
      const text = (await label.getText()).trim();
      if (/^\d+$/.test(text)) {
        return parseInt(text, 10);
      }
    }
    return 0;
  }

  // Polls until the badge shows the expected count or the timeout passes, and
  // returns the last count seen so the step can report it.
  async waitForCartBadgeCount(expected: number, timeoutMs = 5000): Promise<number> {
    const start = Date.now();
    let count = await this.getCartBadgeCount();
    while (count !== expected && Date.now() - start < timeoutMs) {
      await this.driver.pause(250);
      count = await this.getCartBadgeCount();
    }
    return count;
  }

  async isCartBadgeVisible(): Promise<boolean> {
    const count = await this.getCartBadgeCount();
    return count > 0;
  }

  async addFirstProductToCart(): Promise<void> {
    const el = await this.driver.$("(//*[@content-desc='test-ADD TO CART'])[1]");
    await el.waitForExist({ timeout: 10000 });
    await el.click();
  }

  async removeFirstProductFromCart(): Promise<void> {
    const el = await this.driver.$("//*[@content-desc='test-REMOVE']");
    await el.waitForExist({ timeout: 5000 });
    await el.click();
  }
}
