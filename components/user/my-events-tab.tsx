"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { eventService } from "@/lib/events"
import { registrationService } from "@/lib/registrations"
import { useAuth } from "@/contexts/auth-context"
import { Calendar, MapPin, Users, Clock, CheckCircle, X } from "lucide-react"

export function MyEventsTab() {
  const { user } = useAuth()
  const [registrations, setRegistrations] = useState(registrationService.getRegistrations())
  const events = eventService.getEvents()

  const userRegistrations = registrationService.getUserRegistrations(user?.id || "")
  const registeredEvents = events.filter((event) => userRegistrations.some((reg) => reg.eventId === event.id))

  const upcomingEvents = registeredEvents.filter((event) => event.status === "upcoming")
  const pastEvents = registeredEvents.filter((event) => event.status === "completed")

  const handleCancelRegistration = (eventId: string) => {
    if (!user) return

    if (confirm("Are you sure you want to cancel your registration?")) {
      registrationService.cancelRegistration(user.id, eventId)
      setRegistrations(registrationService.getRegistrations())
    }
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

  const EventCard = ({ event, showCancelButton = false }: { event: any; showCancelButton?: boolean }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start mb-2">
          <Badge className={getCategoryColor(event.category)}>{event.category}</Badge>
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Registered
          </Badge>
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

        {showCancelButton && (
          <Button
            variant="outline"
            className="w-full bg-transparent"
            onClick={() => handleCancelRegistration(event.id)}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel Registration
          </Button>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Events</h1>
        <p className="text-gray-600">Manage your event registrations</p>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming">Upcoming Events ({upcomingEvents.length})</TabsTrigger>
          <TabsTrigger value="past">Past Events ({pastEvents.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-6">
          {upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} showCancelButton={true} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming events</h3>
              <p className="text-gray-600 mb-4">You haven't registered for any upcoming events yet</p>
              <Button>Browse Events</Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-6">
          {pastEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No past events</h3>
              <p className="text-gray-600">Your attended events will appear here</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
