"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { eventService, type Event } from "@/lib/events"
import { registrationService } from "@/lib/registrations"
import { useAuth } from "@/contexts/auth-context"
import { EventComments } from "@/components/social/event-comments"
import { ShareEvent } from "@/components/social/share-event"
import { Search, Calendar, MapPin, Users, Clock, CheckCircle, MessageCircle } from "lucide-react"

export function BrowseEventsTab() {
  const { user } = useAuth()
  const [events, setEvents] = useState<Event[]>(eventService.getEvents())
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [registrations, setRegistrations] = useState(registrationService.getRegistrations())
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || event.category === categoryFilter
    const isUpcoming = event.status === "upcoming"
    return matchesSearch && matchesCategory && isUpcoming
  })

  const handleRegister = (eventId: string) => {
    if (!user) return

    try {
      registrationService.registerForEvent(user.id, eventId)
      setRegistrations(registrationService.getRegistrations())
      setEvents(eventService.getEvents()) // Refresh to get updated registration count
    } catch (error) {
      console.error("Registration failed:", error)
    }
  }

  const handleCancelRegistration = (eventId: string) => {
    if (!user) return

    if (confirm("Are you sure you want to cancel your registration?")) {
      registrationService.cancelRegistration(user.id, eventId)
      setRegistrations(registrationService.getRegistrations())
      setEvents(eventService.getEvents()) // Refresh to get updated registration count
    }
  }

  const isRegistered = (eventId: string) => {
    return user ? registrationService.isRegistered(user.id, eventId) : false
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      academic: "bg-blue-100 text-blue-800",
      sports: "bg-green-100 text-green-800",
      cultural: "bg-purple-100 text-purple-800",
      social: "bg-pink-100 text-pink-800",
      workshop: "bg-orange-100 text-orange-800",
    }
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Browse Events</h1>
        <p className="text-gray-600">Discover and join exciting college events</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="academic">Academic</SelectItem>
            <SelectItem value="sports">Sports</SelectItem>
            <SelectItem value="cultural">Cultural</SelectItem>
            <SelectItem value="social">Social</SelectItem>
            <SelectItem value="workshop">Workshop</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => {
          const registered = isRegistered(event.id)
          const isFull = event.registered >= event.capacity

          return (
            <Card key={event.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge className={getCategoryColor(event.category)}>{event.category}</Badge>
                  {registered && (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Registered
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg">{event.title}</CardTitle>
                <CardDescription className="line-clamp-2">{event.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    {event.date}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    {event.time}
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    {event.location}
                  </div>
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    {event.registered}/{event.capacity} registered
                  </div>
                </div>

                <div className="flex space-x-2">
                  {registered ? (
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() => handleCancelRegistration(event.id)}
                    >
                      Cancel Registration
                    </Button>
                  ) : (
                    <Button className="flex-1" disabled={isFull} onClick={() => handleRegister(event.id)}>
                      {isFull ? "Event Full" : "Register"}
                    </Button>
                  )}

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setSelectedEvent(event)}>
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <DialogTitle className="text-xl">{event.title}</DialogTitle>
                            <DialogDescription className="text-base mt-1">{event.description}</DialogDescription>
                          </div>
                          <ShareEvent eventId={event.id} eventTitle={event.title} />
                        </div>
                      </DialogHeader>
                      <div className="mt-4">
                        <EventComments eventId={event.id} eventTitle={event.title} />
                      </div>
                    </DialogContent>
                  </Dialog>

                  <ShareEvent eventId={event.id} eventTitle={event.title} />
                </div>

                {isFull && !registered && (
                  <p className="text-xs text-red-600 text-center">This event has reached maximum capacity</p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredEvents.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600">
            {searchTerm || categoryFilter !== "all"
              ? "Try adjusting your search or filters"
              : "No upcoming events available at the moment"}
          </p>
        </div>
      )}
    </div>
  )
}
