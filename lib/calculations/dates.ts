/** Shared date helpers for calculations (ported from Python). */

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

/** YYYY-MM-DD for CSV date-only fields parsed as UTC midnight (e.g. work_date). */
export function toUtcCalendarIso(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, "0")
  const day = String(d.getUTCDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function calendarDate(y: number, monthIndex: number, day: number): Date {
  return new Date(y, monthIndex, day)
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate()
}

/** Next obligation due date on or after asOf for monthly due_day_of_month. */
export function obligationDueDate(asOf: Date, dueDayOfMonth: number): Date {
  const day = dueDayOfMonth
  let year = asOf.getFullYear()
  let month = asOf.getMonth()

  for (let i = 0; i < 2; i++) {
    const lastDay = daysInMonth(year, month)
    const due = new Date(year, month, Math.min(day, lastDay))
    if (due >= startOfDay(asOf)) {
      return due
    }
    month += 1
    if (month > 11) {
      month = 0
      year += 1
    }
  }

  const lastDay = daysInMonth(year, month)
  return new Date(year, month, Math.min(day, lastDay))
}

export function addDays(d: Date, n: number): Date {
  const out = new Date(d)
  out.setDate(out.getDate() + n)
  return out
}
