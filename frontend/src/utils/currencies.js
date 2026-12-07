// frontend/src/utils/currencies.js

export const CURRENCIES = [
  { code: 'GHS', symbol: 'GH₵', name: 'Ghana Cedi (GH₵ - GHS)' },
  { code: 'USD', symbol: '$', name: 'US Dollar ($ - USD)' },
  { code: 'EUR', symbol: '€', name: 'Euro (€ - EUR)' },
  { code: 'GBP', symbol: '£', name: 'British Pound (£ - GBP)' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira (₦ - NGN)' },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling (KSh - KES)' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand (R - ZAR)' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar (CA$ - CAD)' },
  { code: 'AUD', symbol: 'AU$', name: 'Australian Dollar (AU$ - AUD)' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹ - INR)' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen (¥ - JPY)' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham (AED)' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan (¥ - CNY)' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc (CHF)' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real (R$ - BRL)' },
  { code: 'XOF', symbol: 'CFA', name: 'West African CFA Franc (CFA)' }
];

export const getCurrencySymbol = (code, fallback = '$') => {
  const found = CURRENCIES.find(c => c.code === code);
  return found ? found.symbol : fallback;
};
