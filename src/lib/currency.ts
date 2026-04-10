const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** e.g. ₹1,23,456.78 */
export function formatINR(n: number): string {
  return inr.format(n)
}

/** For hero typography: rupee + grouped integer part, then paise (no dot in second part) */
export function splitINR(n: number): [string, string] {
  const s = formatINR(n)
  const i = s.lastIndexOf('.')
  if (i === -1) return [s, '00']
  return [s.slice(0, i), s.slice(i + 1)]
}
