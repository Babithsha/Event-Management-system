"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { socialService } from "@/lib/social"
import { Share2, Twitter, Facebook, Linkedin, Copy, Check } from "lucide-react"

interface ShareEventProps {
  eventId: string
  eventTitle: string
}

export function ShareEvent({ eventId, eventTitle }: ShareEventProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = (platform: string) => {
    const url = socialService.shareEvent(eventId, platform)

    if (platform === "copy") {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } else {
      window.open(url, "_blank", "width=600,height=400")
    }
  }

  const shareOptions = [
    {
      id: "twitter",
      name: "Twitter",
      icon: Twitter,
      color: "hover:bg-blue-50 hover:text-blue-600",
    },
    {
      id: "facebook",
      name: "Facebook",
      icon: Facebook,
      color: "hover:bg-blue-50 hover:text-blue-700",
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      icon: Linkedin,
      color: "hover:bg-blue-50 hover:text-blue-800",
    },
    {
      id: "copy",
      name: copied ? "Copied!" : "Copy Link",
      icon: copied ? Check : Copy,
      color: copied ? "bg-green-50 text-green-600" : "hover:bg-gray-50",
    },
  ]

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share Event</DialogTitle>
          <DialogDescription>Share "{eventTitle}" with your friends and colleagues</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {shareOptions.map((option) => {
            const Icon = option.icon
            return (
              <Button
                key={option.id}
                variant="outline"
                onClick={() => handleShare(option.id)}
                className={`flex items-center justify-center space-x-2 h-12 ${option.color}`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm">{option.name}</span>
              </Button>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}
