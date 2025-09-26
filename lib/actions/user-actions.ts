"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { hash, compare } from "@/lib/security"

// In a real application, you would use a database and proper authentication
// This is a simplified mock implementation with enhanced security

// Mock database
const users = [
  {
    id: "user_admin",
    name: "Admin User",
    email: "admin@sharemet.com",
    password: "$2a$10$GQH.xZUBHMDUDJnB5Xj9a.6FVGl6H3oLJJYf4Qhq4hJVUOjyCIQnS", // hashed "admin123"
    university: "ShareMet University",
    role: "admin",
    profileImage: null,
    bio: "Platform administrator",
    createdAt: "2023-01-01T00:00:00Z",
    lastLogin: null,
    settings: {
      notifications: true,
      darkMode: false,
      privacy: "public",
    },
  },
]

export type User = {
  id: string
  name: string
  email: string
  university: string
  role: "user" | "admin"
  profileImage: string | null
  bio: string | null
  createdAt: string
  lastLogin: string | null
  settings: {
    notifications: boolean
    darkMode: boolean
    privacy: "public" | "private" | "friends"
  }
}

export async function createUser({
  name,
  email,
  password,
  university,
}: {
  name: string
  email: string
  password: string
  university: string
}) {
  // Check if user already exists
  if (users.some((user) => user.email === email)) {
    throw new Error("User with this email already exists")
  }

  // Hash the password
  const hashedPassword = await hash(password)

  // Create new user
  const userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

  const newUser = {
    id: userId,
    name,
    email,
    password: hashedPassword,
    university,
    role: "user" as const,
    profileImage: null,
    bio: null,
    createdAt: new Date().toISOString(),
    lastLogin: null,
    settings: {
      notifications: true,
      darkMode: false,
      privacy: "public" as const,
    },
  }

  // Add to mock database
  users.push(newUser)

  // Set a secure cookie to simulate authentication
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: "/",
    sameSite: "strict" as const,
  }

  cookies().set("userId", userId, cookieOptions)
  cookies().set("userRole", "user", cookieOptions)

  // Don't return the password
  const { password: _, ...userWithoutPassword } = newUser
  return { success: true, user: userWithoutPassword }
}

export async function loginUser({ email, password }: { email: string; password: string }) {
  // Find user
  const user = users.find((user) => user.email === email)

  if (!user) {
    throw new Error("Invalid email or password")
  }

  // Verify password
  const passwordMatch = await compare(password, user.password)

  if (!passwordMatch) {
    throw new Error("Invalid email or password")
  }

  // Update last login
  user.lastLogin = new Date().toISOString()

  // Set secure cookies
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: "/",
    sameSite: "strict" as const,
  }

  cookies().set("userId", user.id, cookieOptions)
  cookies().set("userRole", user.role, cookieOptions)

  // Don't return the password
  const { password: _, ...userWithoutPassword } = user
  return { success: true, user: userWithoutPassword }
}

export async function logoutUser() {
  cookies().delete("userId")
  cookies().delete("userRole")
  return { success: true }
}

export async function getCurrentUser(): Promise<User | null> {
  const userId = cookies().get("userId")?.value
  const userRole = cookies().get("userRole")?.value

  if (!userId) {
    return null
  }

  // Find user in mock database
  const user = users.find((u) => u.id === userId)

  if (!user) {
    // Clear invalid cookies
    cookies().delete("userId")
    cookies().delete("userRole")
    return null
  }

  // Don't return the password
  const { password, ...userWithoutPassword } = user
  return userWithoutPassword as User
}

export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return user
}

export async function requireAdmin() {
  const user = await getCurrentUser()

  if (!user || user.role !== "admin") {
    redirect("/login")
  }

  return user
}

export async function updateUserProfile(updates: Partial<Omit<User, "id" | "role" | "createdAt">>) {
  const user = await requireAuth()

  // Find user index
  const userIndex = users.findIndex((u) => u.id === user.id)

  if (userIndex === -1) {
    throw new Error("User not found")
  }

  // Update user data
  users[userIndex] = {
    ...users[userIndex],
    ...updates,
    // Prevent updating these fields
    id: user.id,
    role: user.role,
    createdAt: user.createdAt,
  }

  // Don't return the password
  const { password, ...updatedUser } = users[userIndex]
  return { success: true, user: updatedUser }
}

export async function updateUserSettings(settings: Partial<User["settings"]>) {
  const user = await requireAuth()

  // Find user index
  const userIndex = users.findIndex((u) => u.id === user.id)

  if (userIndex === -1) {
    throw new Error("User not found")
  }

  // Update settings
  users[userIndex].settings = {
    ...users[userIndex].settings,
    ...settings,
  }

  // Don't return the password
  const { password, ...updatedUser } = users[userIndex]
  return { success: true, user: updatedUser }
}

export async function changePassword({
  currentPassword,
  newPassword,
}: { currentPassword: string; newPassword: string }) {
  const user = await requireAuth()

  // Find user
  const userIndex = users.findIndex((u) => u.id === user.id)

  if (userIndex === -1) {
    throw new Error("User not found")
  }

  // Verify current password
  const passwordMatch = await compare(currentPassword, users[userIndex].password)

  if (!passwordMatch) {
    throw new Error("Current password is incorrect")
  }

  // Hash and update new password
  const hashedPassword = await hash(newPassword)
  users[userIndex].password = hashedPassword

  return { success: true }
}
