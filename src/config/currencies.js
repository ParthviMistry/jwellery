// Currencies customers can choose on the storefront. Prices are stored in rupees.
//   rupees  how many rupees one unit costs. Update the USD rate by hand when it changes.
//   digits  decimals shown in prices
export const currencies = {
  INR: { rupees: 1, locale: "en-IN", digits: 0 },
  USD: { rupees: 93.6, locale: "en-US", digits: 2 }, // rate of 2 January 2027
};
