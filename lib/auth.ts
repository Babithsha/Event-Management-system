export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "user"
  avatar?: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

// Mock users for demo
const mockUsers: User[] = [
  {
    id: "1",
    email: "admin@college.edu",
    name: "Admin User",
    role: "admin",
    avatar: "/admin-avatar.png",
  },
  {
    id: "2",
    email: "student@college.edu",
    name: "John Student",
    role: "user",
    avatar: "/student-avatar.png",
  },
]

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const user = mockUsers.find((u) => u.email === email)
    if (!user) {
      throw new Error("Invalid credentials")
    }

    // Store in localStorage
    localStorage.setItem("auth_user", JSON.stringify(user))
    return user
  },

  logout: () => {
    localStorage.removeItem("auth_user")
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem("auth_user")
    return stored ? JSON.parse(stored) : null
  },

  register: async (email: string, password: string, name: string): Promise<User> => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      role: "user",
      avatar: "/abstract-user-avatar.png",
    }

    localStorage.setItem("auth_user", JSON.stringify(newUser))
    return newUser
  },
}
