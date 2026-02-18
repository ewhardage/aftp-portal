const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

/**
 * Format a YYYY-MM-DD date string as "Month Day, Year" without timezone issues.
 * Parses the string directly to avoid Date object timezone shifts.
 */
export function formatDateLong(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  return `${MONTHS_LONG[month - 1]} ${day}, ${year}`
}

/**
 * Format a YYYY-MM-DD date string as "Mon Day, Year" without timezone issues.
 */
export function formatDateShort(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  return `${MONTHS_SHORT[month - 1]} ${day}, ${year}`
}

/**
 * Format an ISO timestamp (e.g. "2026-02-10T14:32:00Z") as "Mon Day, Year H:MM AM/PM"
 * Uses UTC values to avoid server/client timezone mismatch.
 */
export function formatTimestamp(ts: string): string {
  const date = new Date(ts)
  const month = MONTHS_SHORT[date.getUTCMonth()]
  const day = date.getUTCDate()
  const year = date.getUTCFullYear()
  const hours = date.getUTCHours()
  const minutes = date.getUTCMinutes()
  const ampm = hours >= 12 ? "PM" : "AM"
  const h = hours % 12 || 12
  const m = minutes.toString().padStart(2, "0")
  return `${month} ${day}, ${year} ${h}:${m} ${ampm}`
}

/**
 * Format an ISO timestamp as "Mon Day, H:MM AM/PM" (short, no year).
 */
export function formatTimestampShort(ts: string): string {
  const date = new Date(ts)
  const month = MONTHS_SHORT[date.getUTCMonth()]
  const day = date.getUTCDate()
  const hours = date.getUTCHours()
  const minutes = date.getUTCMinutes()
  const ampm = hours >= 12 ? "PM" : "AM"
  const h = hours % 12 || 12
  const m = minutes.toString().padStart(2, "0")
  return `${month} ${day}, ${h}:${m} ${ampm}`
}
