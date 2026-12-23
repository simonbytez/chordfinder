// Where someone lives decides the currency, and where the AI looks for prices.
export const COUNTRIES = [
  { code: "US", name: "United States", currency: "USD" },
  { code: "CA", name: "Canada", currency: "CAD" },
  { code: "GB", name: "United Kingdom", currency: "GBP" },
  { code: "IE", name: "Ireland", currency: "EUR" },
  { code: "AU", name: "Australia", currency: "AUD" },
  { code: "NZ", name: "New Zealand", currency: "NZD" },
  { code: "DE", name: "Germany", currency: "EUR" },
  { code: "FR", name: "France", currency: "EUR" },
  { code: "ES", name: "Spain", currency: "EUR" },
  { code: "IT", name: "Italy", currency: "EUR" },
  { code: "NL", name: "Netherlands", currency: "EUR" },
  { code: "SE", name: "Sweden", currency: "SEK" },
  { code: "CH", name: "Switzerland", currency: "CHF" },
  { code: "MX", name: "Mexico", currency: "MXN" },
  { code: "BR", name: "Brazil", currency: "BRL" },
  { code: "IN", name: "India", currency: "INR" },
  { code: "JP", name: "Japan", currency: "JPY" },
];

export function country(code: string) {
  return COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];
}

const formats = new Map<string, Intl.NumberFormat>();
function format(currency: string, options: Intl.NumberFormatOptions) {
  const key = currency + JSON.stringify(options);
  let f = formats.get(key);
  if (!f) formats.set(key, (f = new Intl.NumberFormat(undefined, { style: "currency", currency, ...options })));
  return f;
}

/** "$1,240", or "$4.50" for a small amount that isn't whole. */
export function money(n: number, currency: string): string {
  const cents = Math.abs(n) < 100 && Math.round(n * 100) % 100 !== 0;
  return format(currency, cents ? {} : { maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(n);
}

/** "$12.9K", for axes and tight spots. */
export function shortMoney(n: number, currency: string): string {
  if (Math.abs(n) < 10000) return money(Math.round(n), currency);
  return format(currency, { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function range(low: number, high: number, currency: string): string {
  return Math.round(low) === Math.round(high) ? money(low, currency) : `${money(low, currency)}–${money(high, currency)}`;
}

/** Reads "$1,200.50", "1200" or "1.200,50 €". Null if there's no amount in it. */
export function readMoney(text: string): number | null {
  let s = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(s)) return null;
  const comma = s.lastIndexOf(",");
  const dot = s.lastIndexOf(".");
  // Whichever mark comes last with one or two digits after it is the decimal point
  const last = Math.max(comma, dot);
  const decimals = last >= 0 && s.length - last - 1 <= 2 && s.length - last - 1 > 0;
  if (decimals) s = s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1);
  else s = s.replace(/[.,]/g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
