"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { eventService, type Event } from "@/lib/events"
import { registrationService } from "@/lib/registrations"
import { useAuth } from "@/contexts/auth-context"
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, Users, CheckCircle } from "lucide-react"

interface CalendarViewProps {
  onRegister?: (eventId: string) => void
  onCancelRegistration?: (eventId: string) => void
}

export function CalendarView({ onRegister, onCancelRegistration }: CalendarViewProps) {
  const { user } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [showEventDialog, setShowEventDialog] = useState(false)

  const events = eventService.getEvents()

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const getEventsForDate = (date: Date) => {
    const dateString = date.toISOString().split("T")[0]
    return events.filter((event) => event.date === dateString)
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const isRegistered = (eventId: string) => {
    return user ? registrationService.isRegistered(user.id, eventId) : false
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      academic: "bg-blue-500",
      sports: "bg-green-500",
      cultural: "bg-purple-500",
      social: "bg-pink-500",
      workshop: "bg-orange-500",
    }
    return colors[category as keyof typeof colors] || "bg-gray-500"
  }

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate)
    const firstDay = getFirstDayOfMonth(currentDate)
    const days = []

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 border border-gray-200 bg-gray-50"></div>)
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      const dayEvents = getEventsForDate(date)
      const isToday = new Date().toDateString() === date.toDateString()

      days.push(
        <div
          key={day}
          className={`h-24 border border-gray-200 p-1 cursor-pointer hover:bg-gray-50 ${
            isToday ? "bg-blue-50 border-blue-300" : "bg-white"
          }`}
        >
          <div className={`text-sm font-medium mb-1 ${isToday ? "text-blue-600" : "text-gray-900"}`}>{day}</div>
          <div className="space-y-1">
            {dayEvents.slice(0, 2).map((event) => (
              <div
                key={event.id}
                onClick={() => {
                  setSelectedEvent(event)
                  setShowEventDialog(true)
                }}
                className={`text-xs p-1 rounded text-white cursor-pointer hover:opacity-80 ${getCategoryColor(event.category)}`}
              >
                <div className="truncate font-medium">{event.title}</div>
                <div className="truncate opacity-90">{event.time}</div>
              </div>
            ))}
            {dayEvents.length > 2 && (
              <div className="text-xs text-gray-500 font-medium">+{dayEvents.length - 2} more</div>
            )}
          </div>
        </div>,
      )
    }

    return days
  }

  const handleEventAction = (eventId: string, action: "register" | "cancel") => {
    if (action === "register" && onRegister) {
      onRegister(eventId)
    } else if (action === "cancel" && onCancelRegistration) {
      onCancelRegistration(eventId)
    }
    setShowEventDialog(false)
  }

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </CardTitle>
              <CardDescription>Click on events to view details and register</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => navigateMonth("prev")}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
                Today
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigateMonth("next")}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-0 border border-gray-200 rounded-lg overflow-hidden">
            {/* Day headers */}
            {daysOfWeek.map((day) => (
              <div
                key={day}
                className="bg-gray-100 p-2 text-center text-sm font-medium text-gray-700 border-b border-gray-200"
              >
                {day}
              </div>
            ))}
            {/* Calendar days */}
            {renderCalendarDays()}
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Event Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {[
              { category: "academic", label: "Academic" },
              { category: "sports", label: "Sports" },
              { category: "cultural", label: "Cultural" },
              { category: "social", label: "Social" },
              { category: "workshop", label: "Workshop" },
            ].map(({ category, label }) => (
              <div key={category} className="flex items-center space-x-2">
                <div className={`w-4 h-4 rounded ${getCategoryColor(category)}`}></div>
                <span className="text-sm text-gray-700">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Event Details Dialog */}
      <Dialog open={showEventDialog} onOpenChange={setShowEventDialog}>
        <DialogContent className="max-w-md">
          {selectedEvent && (
            <>
              <DialogHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={`${getCategoryColor(selectedEvent.category)} text-white`}>
                    {selectedEvent.category}
                  </Badge>
                  {isRegistered(selectedEvent.id) && (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Registered
                    </Badge>
                  )}
                </div>
                <DialogTitle className="text-xl">{selectedEvent.title}</DialogTitle>
                <DialogDescription className="text-base">{selectedEvent.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    {selectedEvent.date}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    {selectedEvent.time}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {selectedEvent.location}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    {selectedEvent.registered}/{selectedEvent.capacity} registered
                  </div>
                </div>

                {user?.role === "user" && (
                  <div className="pt-4 border-t">
                    {isRegistered(selectedEvent.id) ? (
                      <Button
                        variant="outline"
                        className="w-full bg-transparent"
                        onClick={() => handleEventAction(selectedEvent.id, "cancel")}
                      >
                        Cancel Registration
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        disabled={selectedEvent.registered >= selectedEvent.capacity}
                        onClick={() => handleEventAction(selectedEvent.id, "register")}
                      >
                        {selectedEvent.registered >= selectedEvent.capacity ? "Event Full" : "Register"}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
