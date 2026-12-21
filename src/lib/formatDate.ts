const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** '2026-03' -> 'March 2026', '2026-03-14' -> '14 March 2026'. */
export function formatDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  if (!year || !month) return date
  const monthName = MONTHS[month - 1] ?? ''
  return day ? `${day} ${monthName} ${year}` : `${monthName} ${year}`
}
