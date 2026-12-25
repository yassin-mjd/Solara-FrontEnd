export const clientMoney = (value: number, currency = 'MAD') => {
  try { return new Intl.NumberFormat('en-MA', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value) }
  catch { return `${new Intl.NumberFormat('en-MA', { maximumFractionDigits: 0 }).format(value)} ${currency}` }
}

export function clientMoneyTotals(items: { amount: number; currency: string }[]) {
  const totals = new Map<string, number>()
  items.forEach((item) => totals.set(item.currency, (totals.get(item.currency) ?? 0) + item.amount))
  return [...totals.entries()].map(([currency, amount]) => clientMoney(amount, currency)).join(' · ') || clientMoney(0)
}

export const clientDate = (value: string) => value.includes('Today') ? value : value

export function initialsFor(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase()
}
