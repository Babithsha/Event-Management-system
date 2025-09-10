"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { supportService, type SupportTicket } from "@/lib/support"
import { ChatInterface } from "@/components/support/chat-interface"
import { ArrowLeft, MessageCircle, Clock, CheckCircle, AlertCircle, Users } from "lucide-react"

export function AdminSupportTab() {
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [activeView, setActiveView] = useState<"list" | "chat">("list")
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")

  useEffect(() => {
    setTickets(supportService.getTickets())
  }, [])

  const handleTicketUpdate = () => {
    setTickets(supportService.getTickets())
    if (selectedTicket) {
      const updatedTicket = supportService.getTickets().find((t) => t.id === selectedTicket.id)
      if (updatedTicket) {
        setSelectedTicket(updatedTicket)
      }
    }
  }

  const handleStatusChange = (ticketId: string, newStatus: SupportTicket["status"]) => {
    supportService.updateTicketStatus(ticketId, newStatus)
    handleTicketUpdate()
  }

  const filteredTickets = tickets.filter((ticket) => {
    if (statusFilter === "all") return true
    return ticket.status === statusFilter
  })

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

  const getPriorityColor = (priority: string) => {
    const colors = {
      low: "bg-green-100 text-green-800",
      medium: "bg-yellow-100 text-yellow-800",
      high: "bg-red-100 text-red-800",
    }
    return colors[priority as keyof typeof colors] || "bg-gray-100 text-gray-800"
  }

  if (activeView === "chat" && selectedTicket) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => setActiveView("list")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tickets
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Support Ticket</h1>
              <p className="text-gray-600">
                #{selectedTicket.id} • {selectedTicket.userName}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Select
              value={selectedTicket.status}
              onValueChange={(value) => handleStatusChange(selectedTicket.id, value as SupportTicket["status"])}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <ChatInterface ticket={selectedTicket} onTicketUpdate={handleTicketUpdate} />
      </div>
    )
  }

  const stats = [
    {
      label: "Total Tickets",
      value: tickets.length,
      icon: MessageCircle,
      color: "text-blue-600",
    },
    {
      label: "Open Tickets",
      value: tickets.filter((t) => t.status === "open").length,
      icon: AlertCircle,
      color: "text-red-600",
    },
    {
      label: "In Progress",
      value: tickets.filter((t) => t.status === "in-progress").length,
      icon: Clock,
      color: "text-yellow-600",
    },
    {
      label: "Resolved",
      value: tickets.filter((t) => t.status === "resolved").length,
      icon: CheckCircle,
      color: "text-green-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Support Management</h1>
        <p className="text-gray-600">Manage user support tickets and provide assistance</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filter */}
      <div className="flex justify-between items-center">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tickets</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in-progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.length > 0 ? (
          filteredTickets.map((ticket) => (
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
                    <Badge className={getPriorityColor(ticket.priority)} variant="outline">
                      {ticket.priority}
                    </Badge>
                  </div>
                  <span className="text-sm text-gray-500">#{ticket.id}</span>
                </div>
                <CardTitle className="text-lg">{ticket.subject}</CardTitle>
                <CardDescription>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Users className="h-3 w-3" />
                      <span>{ticket.userName}</span>
                    </div>
                    <span>•</span>
                    <span>Created {new Date(ticket.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>Updated {new Date(ticket.updatedAt).toLocaleDateString()}</span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MessageCircle className="h-4 w-4" />
                    <span>{ticket.messages.length} messages</span>
                  </div>
                  <Button variant="outline" size="sm">
                    View & Reply
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
            <p className="text-gray-600">
              {statusFilter !== "all" ? `No ${statusFilter} tickets at the moment` : "No support tickets yet"}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
