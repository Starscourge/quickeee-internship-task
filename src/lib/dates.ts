export const formatYear = (year: number) => (year < 0 ? `${-year} BCE` : `${year} CE`)

export const formatDay = (date: Date) =>
  date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const formatDateTime = (date: Date) =>
  `${formatDate(date)}, ${date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`

export const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** Local midnight for a YYYY-MM-DD string. */
export const parseDay = (iso: string) => {
  const [y = 0, m = 1, d = 1] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const toDayString = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')

/** A coupon is valid through the whole of its last day. */
export const isPast = (iso: string, now: Date) => now >= addDays(parseDay(iso), 1)
