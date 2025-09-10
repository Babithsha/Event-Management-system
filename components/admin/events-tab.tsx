"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { eventService, type Event } from "@/lib/events"
import { Search, Edit, Trash2, Plus, Calendar, MapPin, Users } from "lucide-react"
import * as XLSX from 'xlsx'

interface EventsTabProps {
  onCreateEvent: () => void
}

export function EventsTab({ onCreateEvent }: EventsTabProps) {
  const [events, setEvents] = useState<Event[]>(eventService.getEvents())
  const [searchTerm, setSearchTerm] = useState("")

  const filteredEvents = events.filter(
    (event) =>
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDeleteEvent = (id: string) => {
    if (confirm("Are you sure you want to delete this event?")) {
      eventService.deleteEvent(id)
      setEvents(eventService.getEvents())
    }
  }

  // Vibrant category colors
  const getCategoryColor = (category: string) => {
    const colors = {
      academic: "bg-gradient-to-r from-blue-400 to-blue-600 text-white shadow",
      sports: "bg-gradient-to-r from-green-400 to-green-600 text-white shadow",
      cultural: "bg-gradient-to-r from-purple-400 to-pink-500 text-white shadow",
      social: "bg-gradient-to-r from-pink-400 to-red-400 text-white shadow",
      workshop: "bg-gradient-to-r from-orange-400 to-yellow-500 text-white shadow",
    }
    return colors[category as keyof typeof colors] || "bg-gray-200 text-gray-700"
  }

  // Vibrant status colors
  const getStatusColor = (status: string) => {
    const colors = {
      upcoming: "bg-gradient-to-r from-green-300 to-green-500 text-white shadow",
      ongoing: "bg-gradient-to-r from-blue-300 to-blue-500 text-white shadow",
      completed: "bg-gradient-to-r from-gray-300 to-gray-500 text-white shadow",
      cancelled: "bg-gradient-to-r from-red-300 to-red-500 text-white shadow",
    }
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  // Show prebooked students for each event
  const getPrebookedStudents = (event: Event) => {
    if (!event.prebooked) return []
    return event.prebooked.map((userId) => {
      // In a real app, fetch user details by userId
      return { userId, bookedAt: event.prebookedAt?.[userId] }
    })
  }

  // Club Upload State (per event)
  const [clubSheetDataMap, setClubSheetDataMap] = useState<{ [eventId: string]: any[] }>({})
  const [clubSearchMap, setClubSearchMap] = useState<{ [eventId: string]: string }>({})
  const [clubSearchResultsMap, setClubSearchResultsMap] = useState<{ [eventId: string]: any[] }>({})

  // Handle Excel Upload (per event)
  const handleClubUpload = (e: React.FormEvent<HTMLFormElement>, eventId: string) => {
    e.preventDefault()
    const input = (e.currentTarget.elements[0] as HTMLInputElement)
    if (!input.files || input.files.length === 0) return
    const file = input.files[0]
    const reader = new FileReader()
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target?.result as ArrayBuffer)
      const workbook = XLSX.read(data, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const sheet = workbook.Sheets[sheetName]
      const json = XLSX.utils.sheet_to_json(sheet)
      setClubSheetDataMap(prev => ({ ...prev, [eventId]: json }))
      setClubSearchResultsMap(prev => ({ ...prev, [eventId]: json }))
    }
    reader.readAsArrayBuffer(file)
  }

  // Handle Club Search (per event)
  const handleClubSearch = (e: React.FormEvent<HTMLFormElement>, eventId: string) => {
    e.preventDefault()
    const sheetData = clubSheetDataMap[eventId] || []
    if (!sheetData.length) return
    const term = (clubSearchMap[eventId] || '').trim().toLowerCase()
    const results = sheetData.filter((row: any) =>
      Object.values(row).some((val: any) => String(val).toLowerCase().includes(term))
    )
    setClubSearchResultsMap(prev => ({ ...prev, [eventId]: results }))
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{
      background: "linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)"
    }}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent flex items-center gap-2">
            <Calendar className="h-8 w-8 text-indigo-500" />
            Event Dashboard
          </h1>
          <p className="text-gray-700 font-medium">
            Create and manage college events with style.<br />
            <span className="block mt-2 text-base text-indigo-700 font-semibold">
              <strong>Credit Info:</strong> Each event helps you clear required credits for graduation.<br />
              <ul className="list-disc ml-6 mt-2 text-indigo-800">
                <li><strong>Group 2</strong>: Sports and Extra-Cultural Events</li>
                <li><strong>Group 3</strong>: Technical Events</li>
              </ul>
              <span className="block mt-2">By participating in hackathons, students can claim experimental elective credits.<br/>Participate in events from each group to complete your credits!</span>
            </span>
          </p>
        </div>
        <Button
          onClick={onCreateEvent}
          className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-bold rounded-lg shadow-lg hover:scale-105 transition-transform"
        >
          <Plus className="h-5 w-5 mr-2" />
          Create Event
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-indigo-400 h-5 w-5" />
        <Input
          placeholder="Search events..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-12 py-3 rounded-xl border-2 border-indigo-200 focus:border-indigo-500 transition"
        />
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredEvents.map((event) => (
          <Card
            key={event.id}
            className="rounded-2xl shadow-xl hover:shadow-2xl transition-shadow bg-white/90 border-0"
          >
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <Badge className={getCategoryColor(event.category) + " px-3 py-1 rounded-full text-sm"}>
                  {event.category}
                </Badge>
                <Badge className={getStatusColor(event.status) + " px-3 py-1 rounded-full text-sm"}>
                  {event.status}
                </Badge>
              </div>
              <CardTitle className="text-xl font-bold mt-2">{event.title}</CardTitle>
              <CardDescription className="line-clamp-2 text-gray-600">{event.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-base text-gray-700">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2 text-indigo-400" />
                  {event.date} at {event.time}
                </div>
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-pink-400" />
                  {event.location}
                </div>
                <div className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-green-400" />
                  {event.registered}/{event.capacity} registered
                </div>
              </div>

              {/* Club Data Upload Section for this event */}
              <section className="bg-gray-50 rounded-lg shadow p-4 border border-gray-200 flex flex-col gap-3 mt-2">
                <h4 className="text-base font-semibold text-gray-800 mb-1">Club Data Upload</h4>
                <form className="flex flex-col gap-2" onSubmit={e => handleClubUpload(e, event.id)}>
                  <input type="file" accept=".csv,.xlsx" className="border border-gray-300 rounded px-3 py-2 text-sm" />
                  <Button type="submit" className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-extrabold rounded-lg shadow-lg hover:scale-105 hover:from-purple-500 hover:to-blue-600 transition-all px-5 py-2 text-base tracking-wide flex items-center gap-2">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4" /></svg>
                    Upload
                  </Button>
                </form>
                <form className="flex gap-2" onSubmit={e => handleClubSearch(e, event.id)}>
                  <input
                    type="text"
                    placeholder="Search student by name or ID..."
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                    value={clubSearchMap[event.id] || ''}
                    onChange={e => setClubSearchMap(prev => ({ ...prev, [event.id]: e.target.value }))}
                  />
                  <Button type="submit" className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-extrabold rounded-lg shadow-lg hover:scale-105 hover:from-indigo-500 hover:to-pink-500 transition-all px-5 py-2 text-base tracking-wide flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    Search
                  </Button>
                </form>
                <div className="min-h-[40px] text-gray-700 text-xs">
                  {(clubSearchResultsMap[event.id] && clubSearchResultsMap[event.id].length > 0) ? (
                    <ul className="list-disc ml-5">
                      {clubSearchResultsMap[event.id].map((row, idx) => (
                        <li key={idx}>{Object.values(row).join(' | ')}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="italic text-gray-500">No results found or no data uploaded.</span>
                  )}
                </div>
              </section>

              {/* Prebooked Students Section */}
              {getPrebookedStudents(event).length > 0 && (
                <div className="mt-2">
                  <h5 className="font-semibold text-sm text-indigo-700 mb-1">Prebooked Students (24h hold):</h5>
                  <ul className="list-disc ml-5 text-xs text-gray-700">
                    {getPrebookedStudents(event).map((s) => (
                      <li key={s.userId}>
                        User ID: {s.userId} (since {s.bookedAt ? new Date(s.bookedAt).toLocaleString() : 'N/A'})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <div className="text-base">
                  <span className="text-gray-500">Registration: </span>
                  <span className="font-semibold text-indigo-600">
                    {Math.round((event.registered / event.capacity) * 100)}%
                  </span>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full border-indigo-200 hover:bg-indigo-50 transition"
                  >
                    <Edit className="h-4 w-4 text-indigo-500" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full border-red-200 hover:bg-red-50 transition"
                    onClick={() => handleDeleteEvent(event.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredEvents.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="h-16 w-16 text-indigo-300 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">No events found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm ? "Try adjusting your search terms" : "Get started by creating your first event"}
          </p>
          <Button
            onClick={onCreateEvent}
            className="bg-gradient-to-r from-pink-500 to-indigo-500 text-white font-bold rounded-lg shadow-lg hover:scale-105 transition-transform"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Event
          </Button>
        </div>
      )}
    </div>
  )
}
