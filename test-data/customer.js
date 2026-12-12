// Public demo account documented by the Practice Software Testing project.
// Override through environment variables if the demo credentials change.
module.exports = {
  email: process.env.DEMO_USER_EMAIL || 'tester@practicesoftwaretesting.com',
  password: process.env.DEMO_USER_PASSWORD || 'Practice@11223344',

  shipping: {
  country: 'Austria',
  postalCode: '5730',
  houseNumber: '98'
  }
};
