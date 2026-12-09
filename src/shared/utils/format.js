// Fixed locale so server- and client-rendered markup match during hydration.
const LOCALE = 'en-US';

const currency = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const dateTime = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' });

export const formatCurrency = (amount) => currency.format(amount);
export const formatDateTime = (iso) => dateTime.format(new Date(iso));

/** YYYY-MM-DD in the user's local time zone (for <input type="date" min>). */
export function toLocalDateInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
