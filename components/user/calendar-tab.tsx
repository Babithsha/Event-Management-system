"use client"

import { useState } from "react"
import { CalendarView } from "@/components/calendar/calendar-view"
import { registrationService } from "@/lib/registrations"
import { useAuth } from "@/contexts/auth-context"

export function UserCalendarTab() {
  const { user } = useAuth()
  const [, setRefresh] = useState(0)

  const handleRegister = (eventId: string) => {
    if (!user) return

    try {
      registrationService.registerForEvent(user.id, eventId)
      setRefresh((prev) => prev + 1) // Force re-render
    } catch (error) {
      console.error("Registration failed:", error)
    }
  }

  const handleCancelRegistration = (eventId: string) => {
    if (!user) return

    if (confirm("Are you sure you want to cancel your registration?")) {
      registrationService.cancelRegistration(user.id, eventId)
      setRefresh((prev) => prev + 1) // Force re-render
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Event Calendar</h1>
        <p className="text-gray-600">View and register for events in calendar format</p>
      </div>
      <CalendarView onRegister={handleRegister} onCancelRegistration={handleCancelRegistration} />
    </div>
  )
}
