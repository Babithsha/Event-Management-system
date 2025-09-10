export interface Registration {
  id: string
  userId: string
  eventId: string
  registeredAt: string
  status: "registered" | "attended" | "cancelled"
}

// Mock registrations data
const mockRegistrations: Registration[] = [
  {
    id: "1",
    userId: "2",
    eventId: "1",
    registeredAt: "2024-03-01T10:00:00Z",
    status: "registered",
  },
]

export const registrationService = {
  getRegistrations: (): Registration[] => {
    const stored = localStorage.getItem("registrations")
    return stored ? JSON.parse(stored) : mockRegistrations
  },

  saveRegistrations: (registrations: Registration[]) => {
    localStorage.setItem("registrations", JSON.stringify(registrations))
  },

  getUserRegistrations: (userId: string): Registration[] => {
    return registrationService.getRegistrations().filter((r) => r.userId === userId)
  },

  registerForEvent: (userId: string, eventId: string): Registration => {
    const registrations = registrationService.getRegistrations()
    const newRegistration: Registration = {
      id: Date.now().toString(),
      userId,
      eventId,
      registeredAt: new Date().toISOString(),
      status: "registered",
    }
    registrations.push(newRegistration)
    registrationService.saveRegistrations(registrations)

    // Update event registration count
    const { eventService } = require("./events")
    const events = eventService.getEvents()
    const eventIndex = events.findIndex((e: any) => e.id === eventId)
    if (eventIndex !== -1) {
      events[eventIndex].registered += 1
      eventService.saveEvents(events)
    }

    return newRegistration
  },

  cancelRegistration: (userId: string, eventId: string): boolean => {
    const registrations = registrationService.getRegistrations()
    const index = registrations.findIndex((r) => r.userId === userId && r.eventId === eventId)
    if (index === -1) return false

    registrations.splice(index, 1)
    registrationService.saveRegistrations(registrations)

    // Update event registration count
    const { eventService } = require("./events")
    const events = eventService.getEvents()
    const eventIndex = events.findIndex((e: any) => e.id === eventId)
    if (eventIndex !== -1) {
      events[eventIndex].registered = Math.max(0, events[eventIndex].registered - 1)
      eventService.saveEvents(events)
    }

    return true
  },

  isRegistered: (userId: string, eventId: string): boolean => {
    return registrationService
      .getRegistrations()
      .some((r) => r.userId === userId && r.eventId === eventId && r.status === "registered")
  },
}
