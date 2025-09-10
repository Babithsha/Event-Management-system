"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { AdminLayout } from "@/components/admin/admin-layout"
import { OverviewTab } from "@/components/admin/overview-tab"
import { EventsTab } from "@/components/admin/events-tab"
import { CreateEventForm } from "@/components/admin/create-event-form"
import { CalendarTab } from "@/components/admin/calendar-tab"
import { AdminSupportTab } from "@/components/admin/support-tab"
import { UserLayout } from "@/components/user/user-layout"
import { UserDashboardTab } from "@/components/user/user-dashboard-tab"
import { BrowseEventsTab } from "@/components/user/browse-events-tab"
import { MyEventsTab } from "@/components/user/my-events-tab"
import { UserCalendarTab } from "@/components/user/calendar-tab"
import { UserActivity } from "@/components/social/user-activity"
import { UserSupportTab } from "@/components/support/user-support-tab"

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("overview")
  const { user, isAuthenticated, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, loading, router])

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        setActiveTab("overview")
      } else {
        setActiveTab("dashboard")
      }
    }
  }, [user])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  const adminTabs: Record<string, React.ReactNode> = {
    overview: <OverviewTab />,
    events: <EventsTab onCreateEvent={() => setActiveTab("create-event")} />,
    "create-event": <CreateEventForm onBack={() => setActiveTab("events")} onSuccess={() => setActiveTab("events")} />,
    calendar: <CalendarTab />,
    users: (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">User Management</h2>
        <p className="text-gray-600">Coming soon...</p>
      </div>
    ),
    support: <AdminSupportTab />,
  }

  if (user?.role === "admin") {
    return (
      <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
        {adminTabs[activeTab] || <OverviewTab />}
      </AdminLayout>
    )
  }

  const userTabs: Record<string, React.ReactNode> = {
    dashboard: <UserDashboardTab onViewEvents={() => setActiveTab("events")} />,
    events: <BrowseEventsTab />,
    calendar: <UserCalendarTab />,
    "my-events": <MyEventsTab />,
    activity: <UserActivity />,
    profile: (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold mb-2">Profile Settings</h2>
        <p className="text-gray-600">Coming soon...</p>
      </div>
    ),
    support: <UserSupportTab />,
  }

  return (
    <UserLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {userTabs[activeTab] || <UserDashboardTab onViewEvents={() => setActiveTab("events")} />}
    </UserLayout>
  )
}
