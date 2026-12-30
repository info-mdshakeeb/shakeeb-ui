import { WorkingHours, type WorkSchedule } from "@/registry/ui/working-hours"

const night: WorkSchedule = {
  label: "Dhaka",
  timeZone: "Asia/Dhaka",
  start: 22,
  end: 6,
}

const day: WorkSchedule = {
  label: "New York",
  timeZone: "America/New_York",
  start: 9,
  end: 17,
}

export default function NightShift() {
  return (
    <WorkingHours
      first={night}
      second={day}
      date="2026-12-01"
      variant="outline"
      size="lg"
      className="max-w-md"
    />
  )
}
