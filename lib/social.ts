export interface Comment {
  id: string
  eventId: string
  userId: string
  userName: string
  userAvatar?: string
  content: string
  createdAt: string
  likes: number
  likedBy: string[]
}

export interface UserProfile {
  id: string
  name: string
  email: string
  avatar?: string
  bio?: string
  joinedAt: string
  eventsAttended: number
  eventsCreated: number
  followers: string[]
  following: string[]
}

// Mock comments data
const mockComments: Comment[] = [
  {
    id: "1",
    eventId: "1",
    userId: "2",
    userName: "John Student",
    userAvatar: "/student-avatar.png",
    content: "Really excited for this science fair! Can't wait to see all the innovative projects.",
    createdAt: "2024-03-10T14:30:00Z",
    likes: 5,
    likedBy: ["1", "3", "4", "5", "6"],
  },
  {
    id: "2",
    eventId: "1",
    userId: "3",
    userName: "Sarah Wilson",
    content: "This looks amazing! I've been working on a robotics project that I'm excited to showcase.",
    createdAt: "2024-03-11T09:15:00Z",
    likes: 3,
    likedBy: ["1", "2", "4"],
  },
]

export const socialService = {
  getComments: (eventId?: string): Comment[] => {
    const stored = localStorage.getItem("comments")
    const comments = stored ? JSON.parse(stored) : mockComments
    return eventId ? comments.filter((c: Comment) => c.eventId === eventId) : comments
  },

  saveComments: (comments: Comment[]) => {
    localStorage.setItem("comments", JSON.stringify(comments))
  },

  addComment: (eventId: string, userId: string, userName: string, content: string, userAvatar?: string): Comment => {
    const comments = socialService.getComments()
    const newComment: Comment = {
      id: Date.now().toString(),
      eventId,
      userId,
      userName,
      userAvatar,
      content,
      createdAt: new Date().toISOString(),
      likes: 0,
      likedBy: [],
    }
    comments.push(newComment)
    socialService.saveComments(comments)
    return newComment
  },

  likeComment: (commentId: string, userId: string): boolean => {
    const comments = socialService.getComments()
    const comment = comments.find((c) => c.id === commentId)
    if (!comment) return false

    if (comment.likedBy.includes(userId)) {
      // Unlike
      comment.likedBy = comment.likedBy.filter((id) => id !== userId)
      comment.likes = Math.max(0, comment.likes - 1)
    } else {
      // Like
      comment.likedBy.push(userId)
      comment.likes += 1
    }

    socialService.saveComments(comments)
    return true
  },

  deleteComment: (commentId: string, userId: string): boolean => {
    const comments = socialService.getComments()
    const commentIndex = comments.findIndex((c) => c.id === commentId && c.userId === userId)
    if (commentIndex === -1) return false

    comments.splice(commentIndex, 1)
    socialService.saveComments(comments)
    return true
  },

  shareEvent: (eventId: string, platform: string): string => {
    const baseUrl = window.location.origin
    const eventUrl = `${baseUrl}/event/${eventId}`

    switch (platform) {
      case "twitter":
        return `https://twitter.com/intent/tweet?url=${encodeURIComponent(eventUrl)}&text=${encodeURIComponent("Check out this college event!")}`
      case "facebook":
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}`
      case "linkedin":
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`
      case "copy":
        navigator.clipboard.writeText(eventUrl)
        return eventUrl
      default:
        return eventUrl
    }
  },
}
