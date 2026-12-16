const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

export const usd = (n: number): string => (Math.abs(n) < 100 && Math.abs(n) >= 0.005 ? cents.format(n) : whole.format(n));
export const rate = (n: number): string => `$${n.toFixed(2)}`;
export const count = (n: number): string => new Intl.NumberFormat("en-US").format(n);
export const percent = (part: number, total: number): string => `${total > 0 ? Math.round((part / total) * 100) : 0}%`;
