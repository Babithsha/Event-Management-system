"use client"

import { CalendarView } from "@/components/calendar/calendar-view"

export function CalendarTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Event Calendar</h1>
        <p className="text-gray-600">View all events in calendar format</p>
      </div>
      <CalendarView />
    </div>
  )
}
