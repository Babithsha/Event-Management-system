"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { supportService, type SupportTicket } from "@/lib/support"
import { useAuth } from "@/contexts/auth-context"
import { CreateTicketForm } from "./create-ticket-form"
import { ChatInterface } from "./chat-interface"
import { Plus, MessageCircle, Clock, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react"

export function UserSupportTab() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [activeView, setActiveView] = useState<"list" | "create" | "chat">("list")
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)

  useEffect(() => {
    if (user) {
      setTickets(supportService.getUserTickets(user.id))
    }
  }, [user])

  const handleTicketCreated = (ticket: SupportTicket) => {
    setTickets([ticket, ...tickets])
    setSelectedTicket(ticket)
    setActiveView("chat")
  }

  const handleTicketUpdate = () => {
    if (user) {
      setTickets(supportService.getUserTickets(user.id))
    }
  }

  const getStatusColor = (status: string) => {
    const colors = {
      open: "bg-blue-100 text-blue-800",
      "in-progress": "bg-yellow-100 text-yellow-800",
      resolved: "bg-green-100 text-green-800",
      closed: "bg-gray-100 text-gray-800",
    }
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <AlertCircle className="h-3 w-3" />
      case "in-progress":
        return <Clock className="h-3 w-3" />
      case "resolved":
      case "closed":
        return <CheckCircle className="h-3 w-3" />
      default:
        return <AlertCircle className="h-3 w-3" />
    }
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      technical: "bg-red-100 text-red-800",
      event: "bg-blue-100 text-blue-800",
      account: "bg-purple-100 text-purple-800",
      general: "bg-gray-100 text-gray-800",
    }
    return colors[category as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  if (activeView === "create") {
    return <CreateTicketForm onBack={() => setActiveView("list")} onTicketCreated={handleTicketCreated} />
  }

  if (activeView === "chat" && selectedTicket) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={() => setActiveView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tickets
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Support Chat</h1>
            <p className="text-gray-600">Ticket #{selectedTicket.id}</p>
          </div>
        </div>
        <ChatInterface ticket={selectedTicket} onTicketUpdate={handleTicketUpdate} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Center</h1>
          <p className="text-gray-600">Get help with your questions and issues</p>
        </div>
        <Button onClick={() => setActiveView("create")}>
          <Plus className="h-4 w-4 mr-2" />
          New Ticket
        </Button>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {tickets.length > 0 ? (
          tickets.map((ticket) => (
            <Card
              key={ticket.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setSelectedTicket(ticket)
                setActiveView("chat")
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(ticket.status)}>
                      {getStatusIcon(ticket.status)}
                      <span className="ml-1 capitalize">{ticket.status}</span>
                    </Badge>
                    <Badge className={getCategoryColor(ticket.category)} variant="outline">
                      {ticket.category}
                    </Badge>
                  </div>
                  <span className="text-sm text-gray-500">#{ticket.id}</span>
                </div>
                <CardTitle className="text-lg">{ticket.subject}</CardTitle>
                <CardDescription>
                  Created {new Date(ticket.createdAt).toLocaleDateString()} • Last updated{" "}
                  {new Date(ticket.updatedAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MessageCircle className="h-4 w-4" />
                    <span>{ticket.messages.length} messages</span>
                  </div>
                  <Button variant="outline" size="sm">
                    View Chat
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No support tickets</h3>
            <p className="text-gray-600 mb-4">You haven't created any support tickets yet</p>
            <Button onClick={() => setActiveView("create")}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Ticket
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
