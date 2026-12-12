const { expect } = require('@playwright/test');
const customer = require('../test-data/customer');

// Covers cart checks and the remaining checkout steps.
class CheckoutPage {
  constructor(page) {
    this.page = page;
  }

  // Open the cart using the navigation link.
  async openCart() {
    await this.page.getByTestId('nav-cart').click();

    // The cart page uses a checkout progress indicator, not a Cart heading.
    await expect(this.page.getByText('Billing Address', { exact: true })).toBeVisible();

    // Confirm that the cart contains the expected total section.
    await expect(this.page.getByText('Total', { exact: true }).first()).toBeVisible();
  }

  // Find the cart row belonging to a product by its name.
  async findCartRow(productName) {
    const rows = this.page.locator('table tbody tr');

    for (let i = 0; i < await rows.count(); i += 1) {
      const row = rows.nth(i);
      if ((await row.innerText()).toLowerCase().includes(productName.toLowerCase())) {
        return row;
      }
    }

    throw new Error(`Could not find "${productName}" in the cart.`);
  }

  // Check the quantity and extended line total (unit price multiplied by quantity).
  async checkLineTotal(product) {
    const row = await this.findCartRow(product.name);
    const quantity = Number(await row.locator('input[type="number"]').inputValue());
    expect(quantity, `Quantity for ${product.name}`).toBe(product.quantity);

    const rowText = await row.innerText();
    const values = (rowText.match(/(?:\$|€|£)\s?\d[\d,]*(?:\.\d{1,2})?/g) || [])
      .map(value => Number(value.replace(/[^0-9.]/g, '')));

    if (values.length < 2) {
      throw new Error(`Could not read unit price and line total for "${product.name}".`);
    }

    const displayedLineTotal = values[values.length - 1];
    const expectedLineTotal = product.unitPrice * product.quantity;
    expect(Math.round(displayedLineTotal * 100)).toBe(Math.round(expectedLineTotal * 100));
  }

  // Read the cart's displayed total from its summary.
  async getCartTotal() {
    const total = this.page.getByTestId('cart-total');
    await expect(total).toBeVisible();
    const text = await total.innerText();
    const amount = Number(text.replace(/[^0-9.]/g, ''));

    if (!Number.isFinite(amount)) {
      throw new Error(`Could not read the cart total from: "${text}"`);
    }

    return amount;
  }

  // Move from the cart to checkout.
  async continueToCheckout() {
    await this.page.getByTestId('proceed-1').click();
  }

  // Sign in only if the checkout flow asks for it.
  async signInIfAsked() {
    const email = this.page.getByTestId('email');
    if (await email.isVisible().catch(() => false)) {
      await email.fill(customer.email);
      await this.page.getByTestId('password').fill(customer.password);
      await this.page.getByTestId('login-submit').click();
    }
  }

  // Continue from the login step to the address form.
  async continueToAddress() {
    await this.page.getByTestId('proceed-2').click();
  }

  // Enter the three required address fields.
  // The application automatically populates the remaining address details.
  
  async fillShippingAddress() {
    const address = customer.shipping;

    const countryField = this.page.getByTestId('country');
    const postalCodeField = this.page.getByPlaceholder('Your Postcode *');
    const houseNumberField = this.page.getByPlaceholder('e.g. 42 *');

    const streetField = this.page.getByTestId('street');
    const cityField = this.page.getByTestId('city');

    const proceedButton = this.page.getByTestId('proceed-3');

    // Step 1: Select country
    await countryField.selectOption({ label: address.country });

    // Step 2: Enter postal code and trigger address lookup
    await postalCodeField.fill(address.postalCode);
    await postalCodeField.press('Tab');

    // Step 3: Wait for the address lookup
    await expect(streetField).not.toHaveValue('');
    await expect(cityField).not.toHaveValue('');

    // Step 4: Enter house number
    await houseNumberField.fill(address.houseNumber);
    await houseNumberField.press('Tab');

    // Step 5: Verify house number
    await expect(houseNumberField).toHaveValue(address.houseNumber);

    // Step 6: Wait until Proceed is enabled
    await expect(proceedButton).toBeEnabled({
      timeout: 20000
    });

    // Step 7: Continue checkout
    await proceedButton.click();
  }

  // Choose a simulated payment method and submit the demo order.
  async placeDemoOrder() {
    const paymentMethod = this.page.getByTestId('payment-method');
    await expect(paymentMethod).toBeVisible();

    const options = await paymentMethod.locator('option').allTextContents();

    if (options.some(option => option.trim() === 'Cash on Delivery')) {
      await paymentMethod.selectOption({ label: 'Cash on Delivery' });
    } else if (options.some(option => option.trim() === 'Bank Transfer')) {
      await paymentMethod.selectOption({ label: 'Bank Transfer' });
    } else {
      throw new Error('No supported demo payment method is available.');
    }

    await this.page.getByTestId('finish').click();
  }

  // Confirm that the demo site shows a successful order/payment message.
  async checkOrderConfirmation() {
    await expect(
      this.page.getByText(/payment was successful|order.*success|thank you/i).first()
    ).toBeVisible({ timeout: 20000 });
  }
}

module.exports = { CheckoutPage };
