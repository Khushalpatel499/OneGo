import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

export default function AgeCalculator() {
  const [dob, setDob] = useState('')
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10))

  const result = (() => {
    if (!dob) return null
    const from = new Date(dob)
    const target = new Date(to)
    if (isNaN(from.getTime()) || isNaN(target.getTime()) || from > target) return null

    let years = target.getFullYear() - from.getFullYear()
    let months = target.getMonth() - from.getMonth()
    let days = target.getDate() - from.getDate()

    if (days < 0) {
      months--
      days += new Date(target.getFullYear(), target.getMonth(), 0).getDate()
    }
    if (months < 0) { years--; months += 12 }

    const totalDays = Math.floor((target.getTime() - from.getTime()) / 86400000)
    const totalWeeks = Math.floor(totalDays / 7)
    const totalMonths = years * 12 + months
    const nextBirthday = new Date(target.getFullYear(), from.getMonth(), from.getDate())
    if (nextBirthday <= target) nextBirthday.setFullYear(target.getFullYear() + 1)
    const daysToNext = Math.ceil((nextBirthday.getTime() - target.getTime()) / 86400000)

    return { years, months, days, totalDays, totalWeeks, totalMonths, daysToNext }
  })()

  return (
    <ToolLayout toolId="age-calculator" name="Age Calculator" description="Calculate exact age and date differences." category="math">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Date of Birth</label>
            <input type="date" value={dob} onChange={e => setDob(e.target.value)} max={to}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Age on date</label>
            <input type="date" value={to} onChange={e => setTo(e.target.value)}
              className="w-full h-10 rounded-lg border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>

        {result && (
          <div className="space-y-4">
            <div className="rounded-xl border bg-cyan-50 dark:bg-cyan-950/20 p-5 text-center">
              <p className="text-4xl font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums">
                {result.years} <span className="text-2xl">yrs</span>{' '}
                {result.months} <span className="text-2xl">mo</span>{' '}
                {result.days} <span className="text-2xl">days</span>
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Total Days', value: result.totalDays.toLocaleString() },
                { label: 'Total Weeks', value: result.totalWeeks.toLocaleString() },
                { label: 'Total Months', value: result.totalMonths.toLocaleString() },
                { label: 'Days to next birthday', value: result.daysToNext.toLocaleString() },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-lg border bg-card p-3 text-center">
                  <p className="text-xl font-bold tabular-nums">{value}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
