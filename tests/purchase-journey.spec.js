const { test, expect } = require('@playwright/test');
const { ShopPage } = require('../pages/shop.page');
const { CheckoutPage } = require('../pages/checkout.page');

// One end-to-end test, as requested in the assignment.
test('customer can buy two different products and complete demo checkout', async ({ page }) => {
  const shop = new ShopPage(page);
  const checkout = new CheckoutPage(page);

  // Keep the products and quantities together so expected totals are easy to calculate.
  const productsToBuy = [
    { searchTerm: 'pliers', quantity: 2 },
    { searchTerm: 'hammer', quantity: 1 }
  ];
  const cartItems = [];

  // Step 1: Open the store and make sure the correct site loaded.
  await shop.open();
  await expect(page).toHaveTitle(/Toolshop|Practice Software Testing/i);

  // Step 2: Search for each product, open its details and add it to the cart.
  for (const item of productsToBuy) {
    await shop.searchFor(item.searchTerm);
    const listingName = await shop.openMatchingProduct(item.searchTerm);
    const productName = await shop.getProductName();

    // Confirm that the product detail page belongs to the result we selected.
    expect(productName.toLowerCase()).toContain(listingName.toLowerCase());

    // Read the actual displayed price; do not hardcode prices from a shared demo catalogue.
    const unitPrice = await shop.getUnitPrice();
    await shop.setQuantity(item.quantity);

    // The cart badge counts units, so add the quantity already in the cart to this one.
    const quantityAlreadyAdded = cartItems.reduce((sum, product) => sum + product.quantity, 0);
    await shop.addToCart(quantityAlreadyAdded + item.quantity);

    cartItems.push({ name: productName, unitPrice, quantity: item.quantity });

    // Go back to the home page before starting the next, separate product search.
    if (item !== productsToBuy[productsToBuy.length - 1]) {
      await shop.open();
    }
  }

  // Step 3: Keep a clear assertion that the two selected products are different.
  expect(cartItems).toHaveLength(2);
  expect(cartItems[0].name).not.toBe(cartItems[1].name);

  // Step 4: Open the cart and verify each item's quantity and line total.
  await checkout.openCart();
  let expectedCartTotal = 0;

  for (const item of cartItems) {
    await checkout.checkLineTotal(item);
    expectedCartTotal += item.unitPrice * item.quantity;
  }

  // Step 5: Compare the displayed cart total with our independently calculated total.
  const displayedCartTotal = await checkout.getCartTotal();
  expect(Math.round(displayedCartTotal * 100)).toBe(Math.round(expectedCartTotal * 100));

  // Step 6: Continue through the demo checkout and use a simulated payment option.
  await checkout.continueToCheckout();
  await checkout.signInIfAsked();
  await checkout.continueToAddress();
  await checkout.fillShippingAddress();
  await checkout.placeDemoOrder();
  await checkout.checkOrderConfirmation();
});
