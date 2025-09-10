"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Calendar, User, BookOpen, MessageCircle, LogOut, Menu, X, Home, CalendarDays, Activity } from "lucide-react"

interface UserLayoutProps {
  children: React.ReactNode
  activeTab: string
  onTabChange: (tab: string) => void
}

export function UserLayout({ children, activeTab, onTabChange }: UserLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout } = useAuth()

  const navigation = [
    { id: "dashboard", name: "Dashboard", icon: Home },
    { id: "events", name: "Browse Events", icon: Calendar },
    { id: "calendar", name: "Calendar", icon: CalendarDays },
    { id: "my-events", name: "My Events", icon: BookOpen },
    { id: "activity", name: "My Activity", icon: Activity },
    { id: "profile", name: "Profile", icon: User },
    { id: "support", name: "Support", icon: MessageCircle },
  ]

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-pink-100 via-blue-50 via-40% via-green-100 to-indigo-100">
      {/* Sidebar */}
      <aside
        className={`hidden lg:flex flex-col w-60 bg-white border-r border-blue-100 shadow-xl h-screen fixed left-0 top-0 z-50`}
        style={{ minHeight: '100vh' }}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-blue-100">
          <h1 className="text-2xl font-bold text-blue-800 font-serif tracking-tight">Student Portal</h1>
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
                    ? "bg-blue-100 text-blue-900 border-blue-400 shadow"
                    : "text-blue-800 hover:bg-blue-50 hover:text-blue-900 hover:border-blue-200"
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
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md shadow border-b border-blue-100">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="lg:hidden mr-2 text-blue-800" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <h2 className="text-2xl font-bold text-blue-800 font-serif capitalize">
                {navigation.find((item) => item.id === activeTab)?.name || activeTab}
              </h2>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user?.avatar || "/placeholder.svg"} alt={user?.name} />
                    <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-white border-blue-100 text-blue-900" align="end">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-semibold text-base">{user?.name}</p>
                    <p className="w-[200px] truncate text-xs text-blue-500">{user?.email}</p>
                  </div>
                </div>
                <DropdownMenuItem onClick={logout} className="hover:bg-blue-50">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-8 bg-gradient-to-br from-white via-yellow-50 via-30% via-blue-50 via-70% to-pink-50 h-full">
          {children}
        </main>
      </div>
    </div>
  )
}
