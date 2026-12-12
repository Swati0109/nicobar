const { expect } = require('@playwright/test');

// Covers the product journey: home page -> search results -> product details.
class ShopPage {
  constructor(page) {
    this.page = page;
    this.searchBox = page.getByTestId('search-query');
    this.searchButton = page.getByTestId('search-submit');
    this.productNames = page.getByTestId('product-name');
  }

  // Open the store's home page.
  async open() {
    await this.page.goto('/');
  }

  // Search and wait for a result that actually matches the new search term.
  // This prevents the test from accidentally reusing results from the previous search.
  async searchFor(term) {
    await this.searchBox.fill(term);
    await this.searchButton.click();

    const matchingProduct = this.productNames.filter({
      hasText: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    }).first();

    await expect(
      matchingProduct,
      `Search results should contain a product matching "${term}"`
    ).toBeVisible({ timeout: 15000 });
  }

  // Open a product whose name matches the search term, not just the first stale card.
  async openMatchingProduct(term) {
    const matchingProduct = this.productNames.filter({
      hasText: new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    }).first();

    const listingName = (await matchingProduct.innerText()).trim();
    await matchingProduct.click();
    await this.page.getByTestId('add-to-cart').waitFor({ state: 'visible' });

    return listingName;
  }

  // Read the product name shown on the product detail page.
  async getProductName() {
    return (await this.page.getByRole('heading', { level: 1 }).first().innerText()).trim();
  }

  // Read the displayed unit price. Prices are read at runtime because demo data can change.
  async getUnitPrice() {
    const price = this.page.getByTestId('unit-price');
    await expect(price).toBeVisible();

    const text = await price.innerText();
    const amount = Number(text.replace(/[^0-9.]/g, ''));

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error(`Could not read a valid product price from: "${text}"`);
    }

    return amount;
  }

  // Set the quantity on the product detail page.
  async setQuantity(quantity) {
    const quantityBox = this.page.getByTestId('quantity');
    await quantityBox.fill(String(quantity));
    await quantityBox.press('Tab');
  }

  // Add the product and check that the cart badge reflects the expected item count.
  async addToCart(expectedCartQuantity) {
    await this.page.getByTestId('add-to-cart').click();
    await expect(this.page.getByTestId('nav-cart')).toContainText(String(expectedCartQuantity));
  }
}

module.exports = { ShopPage };
