"use client"

import * as React from "react"
import { cn } from "cn"

export type WorkSchedule = {
  label: string
  timeZone: string
  /** Local hours from 0 to 24, in quarter-hour increments. */
  start: number
  end: number
}

const workingHoursSizes = {
  sm: "text-xs [--row-height:2rem]",
  default: "text-sm [--row-height:3rem]",
  lg: "text-base [--row-height:4rem]",
}

export type WorkingHoursProps = Omit<
  React.ComponentProps<"div">,
  "children" | "dangerouslySetInnerHTML"
> & {
  variant?: "default" | "outline"
  size?: keyof typeof workingHoursSizes
  first: WorkSchedule
  second: WorkSchedule
  /** Midnight UTC of the day to compare, in YYYY-MM-DD format. */
  date: string
}

function workingHoursVariants({
  variant = "default",
  size = "default",
  className,
}: Pick<WorkingHoursProps, "variant" | "size" | "className"> = {}) {
  return cn(
    "w-full",
    workingHoursSizes[size],
    variant === "outline" &&
      "rounded-xl border bg-card p-4 text-card-foreground shadow-sm",
    className
  )
}

const slots = 96
const quarter = 15 * 60 * 1000

function schedule({ timeZone, start, end }: WorkSchedule, date: string) {
  const midnight = Date.parse(date + "T00:00:00Z")
  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  })
  return Array.from({ length: slots }, (_, i) => {
    // Format each instant so a clock change during this day is reflected in both rows.
    const time = clock.format(midnight + i * quarter)
    const [h, m] = time.split(":").map(Number)
    const hour = h + m / 60
    const working =
      start <= end ? hour >= start && hour < end : hour >= start || hour < end
    return { time, working }
  })
}

function WorkingHours({
  first,
  second,
  date,
  className,
  variant = "default",
  size = "default",
  ...props
}: WorkingHoursProps) {
  const [index, setIndex] = React.useState<number | null>(null)
  const rows = React.useMemo(
    () => [schedule(first, date), schedule(second, date)],
    [first, second, date]
  )
  const shared = rows[0].map((slot, i) => slot.working && rows[1][i].working)
  const overlap = shared.filter(Boolean).length / 4
  const active = index ?? Math.max(0, shared.indexOf(true))
  const label = (i: number) => (
    <p
      data-slot="working-hours-label"
      className="flex justify-between gap-2 font-medium"
    >
      {[first, second][i].label}
      <span className="font-mono text-muted-foreground">
        {rows[i][active].time}
      </span>
    </p>
  )
  return (
    <div
      data-slot="working-hours"
      data-variant={variant}
      data-size={size}
      className={workingHoursVariants({ variant, size, className })}
      {...props}
    >
      {label(0)}
      <div
        data-slot="working-hours-track"
        className="relative my-3 flex flex-col gap-1 rounded-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-ring"
        onPointerMove={(event) => {
          if (event.buttons || event.pointerType === "touch") return
          const box = event.currentTarget.getBoundingClientRect()
          setIndex(
            Math.max(
              0,
              Math.min(
                slots - 1,
                Math.floor(((event.clientX - box.left) * slots) / box.width)
              )
            )
          )
        }}
      >
        {rows.map((row, i) => (
          <div
            key={i}
            data-slot="working-hours-row"
            aria-hidden="true"
            className={cn(
              "flex h-(--row-height) justify-between",
              i ? "items-start" : "items-end"
            )}
          >
            {row.map((slot, j) => (
              <span
                key={j}
                data-slot="working-hours-tick"
                data-state={
                  shared[j] ? "shared" : slot.working ? "working" : "off"
                }
                className="w-[0.5%] rounded-full transition-[height,background-color] duration-300 data-[state=off]:h-1/5 data-[state=off]:bg-muted-foreground/40 data-[state=shared]:h-full data-[state=shared]:bg-primary data-[state=working]:h-3/5 data-[state=working]:bg-foreground motion-reduce:transition-none"
              />
            ))}
          </div>
        ))}
        <span
          aria-hidden="true"
          data-slot="working-hours-indicator"
          className="pointer-events-none absolute -inset-y-1 w-px bg-foreground ring-2 ring-background"
          style={{ left: `${(active / (slots - 1)) * 100}%` }}
        />
        <input
          type="range"
          min={0}
          max={slots - 1}
          value={active}
          aria-label="Compare local times"
          aria-valuetext={`${first.label} ${rows[0][active].time}, ${second.label} ${rows[1][active].time}${shared[active] ? ", both working" : ""}`}
          onChange={(event) => setIndex(event.currentTarget.valueAsNumber)}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y border-0 p-0 opacity-0"
        />
      </div>
      {label(1)}
      <p
        data-slot="working-hours-summary"
        aria-live="polite"
        className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"
      >
        <span className="size-2 rounded-full bg-primary" />
        {overlap
          ? `${overlap} shared ${overlap === 1 ? "hour" : "hours"}`
          : "No shared hours"}
      </p>
    </div>
  )
}

export { WorkingHours, workingHoursVariants }
