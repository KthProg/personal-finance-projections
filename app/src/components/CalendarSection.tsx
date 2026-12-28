import { useState } from 'react'
import type { Expense, Frequency } from '../types'
import { fmt, frequencyLabel, ordinal } from '../calculations'

interface Props {
  expenses: Expense[]
}

interface CalEvent {
  expense: Expense
  baseDate: string
}

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June',
  'July','August','September','October','November','December']

function occurrenceDays(expense: Expense, baseDate: string, year: number, month: number): number[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(baseDate)) return []
  const [bY, bM, bD] = baseDate.split('-').map(Number)
  const baseMonth0 = bM - 1  // convert to 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const { frequency, frequencyYears = 1 } = expense

  switch (frequency) {
    case 'monthly':
      return bD <= daysInMonth ? [bD] : []

    case 'weekly':
    case 'bi-weekly': {
      const interval = frequency === 'weekly' ? 7 : 14
      const baseMs = new Date(bY, baseMonth0, bD).getTime()
      const days: number[] = []
      for (let d = 1; d <= daysInMonth; d++) {
        const diffDays = Math.round((new Date(year, month, d).getTime() - baseMs) / 86400000)
        if (Math.abs(diffDays) % interval === 0) days.push(d)
      }
      return days
    }

    case 'quarterly': {
      const monthDiff = (year * 12 + month) - (bY * 12 + baseMonth0)
      return monthDiff % 3 === 0 && bD <= daysInMonth ? [bD] : []
    }

    case 'bi-annually': {
      const monthDiff = (year * 12 + month) - (bY * 12 + baseMonth0)
      return monthDiff % 6 === 0 && bD <= daysInMonth ? [bD] : []
    }

    case 'annually':
      return month === baseMonth0 && bD <= daysInMonth ? [bD] : []

    case 'every-x-years':
      return month === baseMonth0 && year >= bY && (year - bY) % frequencyYears === 0 && bD <= daysInMonth
        ? [bD] : []

    default:
      return []
  }
}

function eventsForMonth(expenses: Expense[], year: number, month: number): Map<number, CalEvent[]> {
  const map = new Map<number, CalEvent[]>()
  for (const expense of expenses) {
    for (const dateStr of expense.paymentDates) {
      for (const day of occurrenceDays(expense, dateStr, year, month)) {
        if (!map.has(day)) map.set(day, [])
        map.get(day)!.push({ expense, baseDate: dateStr })
      }
    }
  }
  return map
}

// Date label shown inside the event chip — varies by how often it repeats
function chipDateLabel(baseDate: string, frequency: Frequency): string {
  const [bY, bM, bD] = baseDate.split('-').map(Number)
  const d = new Date(bY, bM - 1, bD)
  const mon = d.toLocaleDateString('en-US', { month: 'short' })
  switch (frequency) {
    case 'monthly':
    case 'weekly':
    case 'bi-weekly':
      return ''
    case 'quarterly':
    case 'bi-annually':
    case 'annually':
      return `${mon} ${ordinal(bD)}`
    case 'every-x-years':
      return `${mon} ${ordinal(bD)}, ${bY}`
    default:
      return ''
  }
}

export default function CalendarSection({ expenses }: Props) {
  const today = new Date()
  const [viewYear, setViewYear]   = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const daysInMonth  = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay()
  const events       = eventsForMonth(expenses, viewYear, viewMonth)

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }
  function goToday() {
    setViewYear(today.getFullYear())
    setViewMonth(today.getMonth())
  }

  const isToday = (d: number) =>
    d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear()

  const totalEvents = [...events.values()].reduce((s, arr) => s + arr.length, 0)

  return (
    <div className="section">
      <div className="section-header">
        <div>
          <h2>Payment Calendar</h2>
          {totalEvents === 0 && (
            <p className="cal-empty-hint">Add payment dates to expenses to see them here.</p>
          )}
        </div>
        <div className="cal-nav">
          <button className="btn-secondary cal-nav-btn" onClick={prevMonth}>‹</button>
          <span className="cal-month-label">{MONTHS[viewMonth]} {viewYear}</span>
          <button className="btn-secondary cal-nav-btn" onClick={nextMonth}>›</button>
          <button className="btn-secondary" onClick={goToday}>Today</button>
        </div>
      </div>

      <div className="cal-grid">
        {DOW.map(d => <div key={d} className="cal-dow">{d}</div>)}

        {cells.map((day, i) => (
          <div
            key={i}
            className={`cal-cell${day === null ? ' cal-cell-empty' : ''}${day && isToday(day) ? ' cal-cell-today' : ''}`}
          >
            {day !== null && (
              <>
                <span className="cal-day-num">{ordinal(day)}</span>
                <div className="cal-events">
                  {(events.get(day) ?? []).map(({ expense, baseDate }, j) => {
                    const dateLabel = chipDateLabel(baseDate, expense.frequency)
                    return (
                      <div
                        key={j}
                        className={`cal-event ${expense.isWithholding ? 'cal-ev-wh' : expense.necessary ? 'cal-ev-nec' : 'cal-ev-disc'}`}
                        title={`${expense.name} · ${fmt(expense.amount)} · ${frequencyLabel(expense)}`}
                      >
                        <span className="cal-ev-name">{expense.name}</span>
                        <span className="cal-ev-meta">
                          <span className="cal-ev-amt">{fmt(expense.amount)}</span>
                          {dateLabel && <span className="cal-ev-date">{dateLabel}</span>}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="cal-legend">
        <span className="cal-legend-item cal-ev-nec">Necessary</span>
        <span className="cal-legend-item cal-ev-disc">Discretionary</span>
        <span className="cal-legend-item cal-ev-wh">Withholding</span>
      </div>
    </div>
  )
}
