"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Home,
  Calendar,
  CalendarDays,
  MessageCircle,
} from "lucide-react"

interface AdminLayoutProps {
  children: React.ReactNode
  activeTab: string
  onTabChange: (tab: string) => void
}

export function AdminLayout({ children, activeTab, onTabChange }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()

  const navigation = [
    { id: "overview", name: "Overview", icon: Home },
    { id: "events", name: "Events", icon: Calendar },
    { id: "calendar", name: "Calendar", icon: CalendarDays },
    { id: "users", name: "Users", icon: Users },
    { id: "support", name: "Support", icon: MessageCircle },
  ]

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`hidden lg:flex flex-col w-60 bg-white border-r border-gray-200 shadow-lg h-screen fixed left-0 top-0 z-50`}
        style={{ minHeight: '100vh' }}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800 font-serif">Admin Panel</h1>
        </div>
        <nav className="mt-8 px-3 flex-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center px-4 py-2.5 rounded-lg text-left text-base font-semibold transition-all duration-200 mb-2 tracking-wide shadow-sm border border-transparent ${
                  activeTab === item.id
                    ? "bg-gray-200 text-gray-900 border-gray-400 shadow"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 hover:border-gray-300"
                }`}
              >
                <Icon className="h-5 w-5 mr-3 opacity-80" />
                {item.name}
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-60">
        {/* Top header */}
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md shadow border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="lg:hidden mr-2 text-gray-700" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <h2 className="text-2xl font-bold text-gray-800 font-serif capitalize">
                {navigation.find((item) => item.id === activeTab)?.name || activeTab}
              </h2>
            </div>

            <div className="flex items-center space-x-4">
              <Button onClick={() => onTabChange("create-event")} size="sm" className="hidden sm:flex bg-gray-800 text-white font-bold rounded-lg shadow hover:bg-gray-700 transition-transform px-4 py-2 text-base">
                <Plus className="h-4 w-4 mr-2" />
                New Event
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user?.avatar || "/placeholder.svg"} alt={user?.name} />
                      <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-white border-gray-200 text-gray-800" align="end">
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-semibold text-base">{user?.name}</p>
                      <p className="w-[200px] truncate text-xs text-gray-500">{user?.email}</p>
                    </div>
                  </div>
                  <DropdownMenuItem onClick={logout} className="hover:bg-gray-100">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-8 bg-gray-50 h-full">
          <div className="flex flex-col md:flex-row md:items-start gap-8 w-full">
            {/* Events Section */}
            <div className="flex-1">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
