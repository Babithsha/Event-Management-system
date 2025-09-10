"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { eventService } from "@/lib/events"
import { registrationService } from "@/lib/registrations"
import { useAuth } from "@/contexts/auth-context"
import { Calendar, Clock, MapPin, Users, TrendingUp } from "lucide-react"

interface UserDashboardTabProps {
  onViewEvents: () => void
}

export function UserDashboardTab({ onViewEvents }: UserDashboardTabProps) {
  const { user } = useAuth()
  const events = eventService.getEvents()
  const userRegistrations = registrationService.getUserRegistrations(user?.id || "")

  const upcomingEvents = events
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3)

  const registeredEvents = events.filter((event) => userRegistrations.some((reg) => reg.eventId === event.id))

  const stats = [
    {
      title: "Registered Events",
      value: registeredEvents.length,
      description: "Events you've joined",
      icon: Calendar,
      color: "text-blue-600",
    },
    {
      title: "Upcoming Events",
      value: upcomingEvents.length,
      description: "Events this month",
      icon: Clock,
      color: "text-green-600",
    },
    {
      title: "Total Events",
      value: events.length,
      description: "Available events",
      icon: TrendingUp,
      color: "text-purple-600",
    },
  ]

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

  // Prebook slot for an event
  const handlePrebook = (eventId: string) => {
    if (!user?.id) return
    const success = eventService.prebookSlot(user.id, eventId)
    if (success) {
      alert('Slot prebooked! It will be held for 24 hours.')
    } else {
      alert('You have already prebooked this slot or an error occurred.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <div className="text-gray-700 font-medium mt-2">
          <span className="block text-base text-blue-700 font-semibold">
            <strong>Credit Requirement:</strong> Earn credits by participating in events. Credits are cleared by attending events. There are two groups:
            <ul className="list-disc ml-6 mt-2 text-blue-800">
              <li><strong>Group 2</strong>: Sports and Extra-Cultural Events</li>
              <li><strong>Group 3</strong>: Technical Events</li>
            </ul>
            <span className="block mt-2">By participating in hackathons, students can claim experimental elective credits.<br/>Participate in events from each group to complete your credits and fulfill your graduation requirements!</span>
          </span>
        </div>
        <p className="text-gray-600 mt-2">Discover and join exciting college events</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Upcoming Events */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>Don't miss these exciting events</CardDescription>
          </div>
          <Button onClick={onViewEvents}>View All</Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="font-medium">{event.title}</h3>
                    <Badge className={getCategoryColor(event.category)}>{event.category}</Badge>
                    {event.category === 'workshop' && (
                      <Badge className="bg-yellow-100 text-yellow-800 ml-2">Hackathon Credit</Badge>
                    )}
                    {event.category === 'sports' || event.category === 'cultural' ? (
                      <Badge className="bg-blue-100 text-blue-800 ml-2">Group 2</Badge>
                    ) : null}
                    {event.category === 'workshop' ? (
                      <Badge className="bg-purple-100 text-purple-800 ml-2">Group 3</Badge>
                    ) : null}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {event.date}
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {event.time}
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {event.location}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center text-sm text-gray-600 mb-1">
                    <Users className="h-4 w-4 mr-1" />
                    {event.registered}/{event.capacity}
                  </div>
                  <Button size="sm" onClick={onViewEvents} className="mr-2">
                    View Details
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handlePrebook(event.id)}>
                    Prebook Slot
                  </Button>
                </div>
              </div>
            ))}
          </div>
          {upcomingEvents.length === 0 && (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming events at the moment</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* My Registered Events */}
      {registeredEvents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>My Registered Events</CardTitle>
            <CardDescription>Events you've signed up for</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {registeredEvents.slice(0, 3).map((event) => (
                <div key={event.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <h4 className="font-medium">{event.title}</h4>
                    <p className="text-sm text-gray-600">
                      {event.date} • {event.location}
                    </p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Registered</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
