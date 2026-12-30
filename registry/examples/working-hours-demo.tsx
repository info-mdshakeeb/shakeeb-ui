"use client"

import * as React from "react"

import { WorkingHours } from "@/registry/ui/working-hours"

const offices = [
  { label: "London", timeZone: "Europe/London", start: 9, end: 17 },
  { label: "Dubai", timeZone: "Asia/Dubai", start: 9, end: 17 },
  { label: "New York", timeZone: "America/New_York", start: 9, end: 17 },
  { label: "Sydney", timeZone: "Australia/Sydney", start: 9, end: 17 },
]
const home = { label: "Dhaka", timeZone: "Asia/Dhaka", start: 9.75, end: 18 }
export default function HoursPreview() {
  const group = React.useId()
  const [city, setCity] = React.useState(offices[0])
  return (
    <div className="flex w-full max-w-3xl flex-col gap-4 sm:flex-row sm:items-center sm:gap-14">
      <fieldset className="flex min-w-0 flex-wrap gap-1 sm:w-36 sm:shrink-0 sm:flex-col">
        <legend className="sr-only">Compare with Dhaka</legend>
        {offices.map((option) => (
          <label
            key={option.label}
            className="cursor-pointer rounded-lg px-2 py-2 text-xs text-muted-foreground hover:bg-muted has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 sm:px-4 sm:text-sm"
          >
            <input
              className="sr-only"
              type="radio"
              name={group}
              value={option.label}
              checked={city === option}
              onChange={() => setCity(option)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <WorkingHours first={home} second={city} date="2026-12-01" />
    </div>
  )
}
