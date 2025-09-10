export interface ChatMessage {
  id: string
  ticketId: string
  senderId: string
  senderName: string
  senderRole: "user" | "admin"
  content: string
  timestamp: string
  type: "text" | "system"
}

export interface SupportTicket {
  id: string
  userId: string
  userName: string
  userEmail: string
  subject: string
  category: "technical" | "event" | "account" | "general"
  status: "open" | "in-progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high"
  createdAt: string
  updatedAt: string
  assignedTo?: string
  messages: ChatMessage[]
}

// Mock support data
const mockTickets: SupportTicket[] = [
  {
    id: "1",
    userId: "2",
    userName: "John Student",
    userEmail: "student@college.edu",
    subject: "Unable to register for Science Fair",
    category: "event",
    status: "resolved",
    priority: "medium",
    createdAt: "2024-03-10T10:00:00Z",
    updatedAt: "2024-03-10T14:30:00Z",
    assignedTo: "1",
    messages: [
      {
        id: "1",
        ticketId: "1",
        senderId: "2",
        senderName: "John Student",
        senderRole: "user",
        content: "Hi, I'm trying to register for the Science Fair but I keep getting an error message. Can you help?",
        timestamp: "2024-03-10T10:00:00Z",
        type: "text",
      },
      {
        id: "2",
        ticketId: "1",
        senderId: "1",
        senderName: "Admin Support",
        senderRole: "admin",
        content:
          "Hello John! I'd be happy to help you with the registration issue. Can you tell me what error message you're seeing?",
        timestamp: "2024-03-10T10:15:00Z",
        type: "text",
      },
      {
        id: "3",
        ticketId: "1",
        senderId: "2",
        senderName: "John Student",
        senderRole: "user",
        content: "It says 'Registration failed. Please try again later.' I've tried multiple times.",
        timestamp: "2024-03-10T10:20:00Z",
        type: "text",
      },
      {
        id: "4",
        ticketId: "1",
        senderId: "1",
        senderName: "Admin Support",
        senderRole: "admin",
        content:
          "I've checked your account and fixed the issue. You should now be able to register successfully. Please try again and let me know if you encounter any problems.",
        timestamp: "2024-03-10T14:30:00Z",
        type: "text",
      },
    ],
  },
]

export const supportService = {
  getTickets: (): SupportTicket[] => {
    const stored = localStorage.getItem("support_tickets")
    return stored ? JSON.parse(stored) : mockTickets
  },

  saveTickets: (tickets: SupportTicket[]) => {
    localStorage.setItem("support_tickets", JSON.stringify(tickets))
  },

  getUserTickets: (userId: string): SupportTicket[] => {
    return supportService.getTickets().filter((ticket) => ticket.userId === userId)
  },

  createTicket: (
    userId: string,
    userName: string,
    userEmail: string,
    subject: string,
    category: SupportTicket["category"],
    initialMessage: string,
  ): SupportTicket => {
    const tickets = supportService.getTickets()
    const ticketId = Date.now().toString()

    const newTicket: SupportTicket = {
      id: ticketId,
      userId,
      userName,
      userEmail,
      subject,
      category,
      status: "open",
      priority: "medium",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: Date.now().toString(),
          ticketId,
          senderId: userId,
          senderName: userName,
          senderRole: "user",
          content: initialMessage,
          timestamp: new Date().toISOString(),
          type: "text",
        },
      ],
    }

    tickets.push(newTicket)
    supportService.saveTickets(tickets)
    return newTicket
  },

  addMessage: (
    ticketId: string,
    senderId: string,
    senderName: string,
    senderRole: "user" | "admin",
    content: string,
  ): ChatMessage => {
    const tickets = supportService.getTickets()
    const ticket = tickets.find((t) => t.id === ticketId)
    if (!ticket) throw new Error("Ticket not found")

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      ticketId,
      senderId,
      senderName,
      senderRole,
      content,
      timestamp: new Date().toISOString(),
      type: "text",
    }

    ticket.messages.push(newMessage)
    ticket.updatedAt = new Date().toISOString()

    // Auto-response simulation for demo
    if (senderRole === "user") {
      setTimeout(() => {
        const autoResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          ticketId,
          senderId: "1",
          senderName: "Admin Support",
          senderRole: "admin",
          content: "Thank you for your message. Our support team will review this and get back to you shortly.",
          timestamp: new Date().toISOString(),
          type: "text",
        }
        ticket.messages.push(autoResponse)
        supportService.saveTickets(tickets)
      }, 2000)
    }

    supportService.saveTickets(tickets)
    return newMessage
  },

  updateTicketStatus: (ticketId: string, status: SupportTicket["status"]): boolean => {
    const tickets = supportService.getTickets()
    const ticket = tickets.find((t) => t.id === ticketId)
    if (!ticket) return false

    ticket.status = status
    ticket.updatedAt = new Date().toISOString()
    supportService.saveTickets(tickets)
    return true
  },

  assignTicket: (ticketId: string, adminId: string): boolean => {
    const tickets = supportService.getTickets()
    const ticket = tickets.find((t) => t.id === ticketId)
    if (!ticket) return false

    ticket.assignedTo = adminId
    ticket.status = "in-progress"
    ticket.updatedAt = new Date().toISOString()
    supportService.saveTickets(tickets)
    return true
  },
}
