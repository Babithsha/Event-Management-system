"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { eventService } from "@/lib/events"
import { Calendar, Users, TrendingUp, Clock } from "lucide-react"

export function OverviewTab() {
  const events = eventService.getEvents()
  const totalEvents = events.length
  const upcomingEvents = events.filter((e) => e.status === "upcoming").length
  const totalRegistrations = events.reduce((sum, event) => sum + event.registered, 0)
  const avgRegistration = totalEvents > 0 ? Math.round(totalRegistrations / totalEvents) : 0

  const stats = [
    {
      title: "Total Events",
      value: totalEvents,
      description: "All events created",
      icon: Calendar,
      color: "from-blue-400 to-blue-600",
    },
    {
      title: "Upcoming Events",
      value: upcomingEvents,
      description: "Events scheduled",
      icon: Clock,
      color: "from-green-400 to-green-600",
    },
    {
      title: "Total Registrations",
      value: totalRegistrations,
      description: "Across all events",
      icon: Users,
      color: "from-purple-400 to-pink-500",
    },
    {
      title: "Avg. Registration",
      value: avgRegistration,
      description: "Per event",
      icon: TrendingUp,
      color: "from-orange-400 to-yellow-500",
    },
  ]

  const recentEvents = events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)

  // Helper for vibrant status badge
  const getStatusColor = (status: string) => {
    if (status === "upcoming") return "bg-gradient-to-r from-green-300 to-green-500 text-white shadow"
    if (status === "ongoing") return "bg-gradient-to-r from-blue-300 to-blue-500 text-white shadow"
    if (status === "completed") return "bg-gradient-to-r from-gray-300 to-gray-500 text-white shadow"
    return "bg-gradient-to-r from-red-300 to-red-500 text-white shadow"
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: "linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)" }}>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent flex items-center gap-2">
          <TrendingUp className="h-8 w-8 text-indigo-500" />
          Dashboard Overview
        </h1>
        <div className="text-gray-700 font-medium">
          Welcome back! Here's what's happening with your events.<br />
          <span className="block mt-2 text-base text-indigo-700 font-semibold">
            <strong>Credit Requirement:</strong> Every student must earn credits by participating in events. Credits are cleared by attending events. There are two groups:
            <ul className="list-disc ml-6 mt-2 text-indigo-800">
              <li><strong>Group 2</strong>: Sports and Extra-Cultural Events</li>
              <li><strong>Group 3</strong>: Technical Events</li>
            </ul>
            <span className="block mt-2">By participating in hackathons, students can claim experimental elective credits.<br/>Participate in events from each group to complete your credits and fulfill your graduation requirements!</span>
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className={`rounded-2xl shadow-xl bg-white/90 border-0`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <span className={`p-2 rounded-full bg-gradient-to-r ${stat.color} text-white shadow-lg`}>
                  <Icon className="h-5 w-5" />
                </span>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-gray-500">{stat.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Events */}
      <Card className="rounded-2xl shadow-xl bg-white/90 border-0">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Recent Events</CardTitle>
          <CardDescription>Latest events created</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between p-4 border rounded-xl bg-gradient-to-r from-indigo-50 to-pink-50">
                <div className="flex-1">
                  <h3 className="font-medium text-lg text-gray-900">{event.title}</h3>
                  <p className="text-sm text-gray-600">
                    {event.location} • {event.date}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-indigo-600">
                    {event.registered}/{event.capacity}
                  </p>
                  <p className="text-xs text-gray-500">registered</p>
                </div>
                <div className={`ml-4 px-3 py-1 rounded-full text-xs font-semibold shadow ${getStatusColor(event.status)}`}>
                  {event.status}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
