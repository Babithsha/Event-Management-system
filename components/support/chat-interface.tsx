"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { supportService, type SupportTicket, type ChatMessage } from "@/lib/support"
import { useAuth } from "@/contexts/auth-context"
import { Send, Clock, CheckCircle, AlertCircle } from "lucide-react"

interface ChatInterfaceProps {
  ticket: SupportTicket
  onTicketUpdate?: () => void
}

export function ChatInterface({ ticket, onTicketUpdate }: ChatInterfaceProps) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>(ticket.messages)
  const [newMessage, setNewMessage] = useState("")
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMessages(ticket.messages)
  }, [ticket.messages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async () => {
    if (!user || !newMessage.trim()) return

    setSending(true)
    try {
      const message = supportService.addMessage(
        ticket.id,
        user.id,
        user.name,
        user.role === "admin" ? "admin" : "user",
        newMessage.trim(),
      )
      setMessages([...messages, message])
      setNewMessage("")
      onTicketUpdate?.()

      // Refresh messages after a delay to catch auto-responses
      setTimeout(() => {
        const updatedTickets = supportService.getTickets()
        const updatedTicket = updatedTickets.find((t) => t.id === ticket.id)
        if (updatedTicket) {
          setMessages(updatedTicket.messages)
        }
      }, 3000)
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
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

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{ticket.subject}</CardTitle>
            <p className="text-sm text-gray-600">Ticket #{ticket.id}</p>
          </div>
          <Badge className={getStatusColor(ticket.status)}>
            {getStatusIcon(ticket.status)}
            <span className="ml-1 capitalize">{ticket.status}</span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.senderRole === "admin" ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`flex items-start space-x-2 max-w-[80%] ${message.senderRole === "admin" ? "" : "flex-row-reverse space-x-reverse"}`}
              >
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={message.senderRole === "admin" ? "/admin-avatar.png" : "/student-avatar.png"}
                    alt={message.senderName}
                  />
                  <AvatarFallback>{message.senderName.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div
                  className={`rounded-lg p-3 ${message.senderRole === "admin" ? "bg-gray-100" : "bg-blue-500 text-white"}`}
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <span
                      className={`text-xs font-medium ${message.senderRole === "admin" ? "text-gray-700" : "text-blue-100"}`}
                    >
                      {message.senderName}
                    </span>
                    <span className={`text-xs ${message.senderRole === "admin" ? "text-gray-500" : "text-blue-200"}`}>
                      {formatTime(message.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm">{message.content}</p>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        {ticket.status !== "closed" && (
          <div className="flex space-x-2">
            <Input
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={sending}
              className="flex-1"
            />
            <Button onClick={handleSendMessage} disabled={!newMessage.trim() || sending}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        )}

        {ticket.status === "closed" && (
          <div className="text-center py-4 text-gray-500">
            <p className="text-sm">This ticket has been closed. Contact support to reopen if needed.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
