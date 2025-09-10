"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { eventService } from "@/lib/events"
import { registrationService } from "@/lib/registrations"
import { socialService } from "@/lib/social"
import { useAuth } from "@/contexts/auth-context"
import { Calendar, MessageCircle, Heart, Users } from "lucide-react"

export function UserActivity() {
  const { user } = useAuth()
  const events = eventService.getEvents()
  const comments = socialService.getComments()
  const userRegistrations = user ? registrationService.getUserRegistrations(user.id) : []

  const userComments = comments.filter((c) => c.userId === user?.id).slice(0, 3)
  const registeredEvents = events
    .filter((event) => userRegistrations.some((reg) => reg.eventId === event.id))
    .slice(0, 3)

  const totalLikes = comments.filter((c) => c.userId === user?.id).reduce((sum, comment) => sum + comment.likes, 0)

  const stats = [
    {
      label: "Events Registered",
      value: userRegistrations.length,
      icon: Calendar,
      color: "text-blue-600",
    },
    {
      label: "Comments Posted",
      value: userComments.length,
      icon: MessageCircle,
      color: "text-green-600",
    },
    {
      label: "Likes Received",
      value: totalLikes,
      icon: Heart,
      color: "text-red-600",
    },
  ]

  if (!user) return null

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>My Activity</span>
          </CardTitle>
          <CardDescription>Your engagement and participation summary</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-2`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-gray-600">{stat.label}</div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Comments */}
      {userComments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Comments</CardTitle>
            <CardDescription>Your latest event discussions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {userComments.map((comment) => {
              const event = events.find((e) => e.id === comment.eventId)
              return (
                <div key={comment.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-xs">
                      {event?.title || "Unknown Event"}
                    </Badge>
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Heart className="h-3 w-3" />
                      <span>{comment.likes}</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700">{comment.content}</p>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {/* Registered Events */}
      {registeredEvents.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>Events you're registered for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {registeredEvents.map((event) => (
              <div key={event.id} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <Calendar className="h-4 w-4 text-blue-600" />
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{event.title}</h4>
                  <p className="text-xs text-gray-600">
                    {event.date} • {event.location}
                  </p>
                </div>
                <Badge className="bg-green-100 text-green-800 text-xs">Registered</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
