export interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  category: "academic" | "sports" | "cultural" | "social" | "workshop"
  capacity: number
  registered: number
  image?: string
  createdBy: string
  status: "upcoming" | "ongoing" | "completed" | "cancelled"
  prebooked?: string[] // userIds of students who prebooked
  prebookedAt?: { [userId: string]: string } // ISO string of prebooking time
}

// Mock events data
const mockEvents: Event[] = [
  {
    id: "1",
    title: "Annual Science Fair",
    description: "Showcase of innovative student projects and research",
    date: "2024-03-15",
    time: "10:00",
    location: "Main Auditorium",
    category: "academic",
    capacity: 500,
    registered: 234,
    image: "/science-fair.png",
    createdBy: "1",
    status: "upcoming",
  },
  {
    id: "2",
    title: "Basketball Championship",
    description: "Inter-college basketball tournament finals",
    date: "2024-03-20",
    time: "18:00",
    location: "Sports Complex",
    category: "sports",
    capacity: 1000,
    registered: 856,
    image: "/basketball.png",
    createdBy: "1",
    status: "upcoming",
  },
  {
    id: "3",
    title: "Cultural Night",
    description: "Evening of music, dance, and cultural performances",
    date: "2024-03-25",
    time: "19:00",
    location: "Open Theater",
    category: "cultural",
    capacity: 800,
    registered: 567,
    image: "/cultural-night.png",
    createdBy: "1",
    status: "upcoming",
  },
]

export const eventService = {
  getEvents: (): Event[] => {
    const stored = localStorage.getItem("events")
    return stored ? JSON.parse(stored) : mockEvents
  },

  saveEvents: (events: Event[]) => {
    localStorage.setItem("events", JSON.stringify(events))
  },

  createEvent: (eventData: Omit<Event, "id" | "registered">): Event => {
    const events = eventService.getEvents()
    const newEvent: Event = {
      ...eventData,
      id: Date.now().toString(),
      registered: 0,
    }
    events.push(newEvent)
    eventService.saveEvents(events)
    return newEvent
  },

  updateEvent: (id: string, eventData: Partial<Event>): Event | null => {
    const events = eventService.getEvents()
    const index = events.findIndex((e) => e.id === id)
    if (index === -1) return null

    events[index] = { ...events[index], ...eventData }
    eventService.saveEvents(events)
    return events[index]
  },

  deleteEvent: (id: string): boolean => {
    const events = eventService.getEvents()
    const filtered = events.filter((e) => e.id !== id)
    if (filtered.length === events.length) return false

    eventService.saveEvents(filtered)
    return true
  },

  prebookSlot: (userId: string, eventId: string): boolean => {
    const events = eventService.getEvents()
    const eventIndex = events.findIndex((e) => e.id === eventId)
    if (eventIndex === -1) return false
    const event = events[eventIndex]
    if (!event.prebooked) event.prebooked = []
    if (!event.prebookedAt) event.prebookedAt = {}
    if (event.prebooked.includes(userId)) return false // already prebooked
    event.prebooked.push(userId)
    event.prebookedAt[userId] = new Date().toISOString()
    eventService.saveEvents(events)
    return true
  },

  getPrebookedForEvent: (eventId: string): string[] => {
    const events = eventService.getEvents()
    const event = events.find((e) => e.id === eventId)
    return event?.prebooked || []
  },

  clearExpiredPrebookings: () => {
    const events = eventService.getEvents()
    const now = new Date()
    events.forEach(event => {
      if (event.prebooked && event.prebookedAt) {
        event.prebooked = event.prebooked.filter(userId => {
          const bookedAt = event.prebookedAt![userId]
          if (!bookedAt) return false
          const diff = now.getTime() - new Date(bookedAt).getTime()
          // 24 hours = 86400000 ms
          return diff < 86400000
        })
        // Remove expired from prebookedAt
        Object.keys(event.prebookedAt).forEach(userId => {
          const bookedAt = event.prebookedAt![userId]
          if (!bookedAt) return
          const diff = now.getTime() - new Date(bookedAt).getTime()
          if (diff >= 86400000) delete event.prebookedAt![userId]
        })
      }
    })
    eventService.saveEvents(events)
  },
}
