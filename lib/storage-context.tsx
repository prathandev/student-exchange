"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { getCurrentUser } from "@/lib/actions/user-actions"

// Define types for our storage
type StoredFile = {
  id: string
  name: string
  type: string
  size: number
  url: string
  createdAt: string
  userId: string
  category: "material" | "scan" | "profile" | "other"
  metadata?: Record<string, any>
}

type StorageContextType = {
  files: StoredFile[]
  addFile: (file: File, category: StoredFile["category"], metadata?: Record<string, any>) => Promise<StoredFile>
  removeFile: (fileId: string) => void
  getFilesByCategory: (category: StoredFile["category"]) => StoredFile[]
  getFileById: (fileId: string) => StoredFile | undefined
  isLoading: boolean
}

const StorageContext = createContext<StorageContextType | undefined>(undefined)

export function StorageProvider({ children }: { children: React.ReactNode }) {
  const [files, setFiles] = useState<StoredFile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<any>(null)

  // Load files from localStorage on mount
  useEffect(() => {
    const loadFiles = async () => {
      try {
        // Get current user
        const user = await getCurrentUser()
        setCurrentUser(user)

        // Load files from localStorage
        if (typeof window !== "undefined") {
          const storedFiles = localStorage.getItem("sharemet-files")
          if (storedFiles) {
            const parsedFiles = JSON.parse(storedFiles) as StoredFile[]
            // Only load files belonging to the current user
            if (user) {
              setFiles(parsedFiles.filter((file) => file.userId === user.id))
            }
          }
        }
      } catch (error) {
        console.error("Failed to load files:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadFiles()
  }, [])

  // Save files to localStorage whenever they change
  useEffect(() => {
    if (typeof window !== "undefined" && files.length > 0) {
      localStorage.setItem("sharemet-files", JSON.stringify(files))
    }
  }, [files])

  // Add a new file
  const addFile = async (
    file: File,
    category: StoredFile["category"],
    metadata?: Record<string, any>,
  ): Promise<StoredFile> => {
    if (!currentUser) {
      throw new Error("User not authenticated")
    }

    // Create a URL for the file (in a real app, this would be a cloud storage URL)
    const fileUrl = URL.createObjectURL(file)

    const newFile: StoredFile = {
      id: `file_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      name: file.name,
      type: file.type,
      size: file.size,
      url: fileUrl,
      createdAt: new Date().toISOString(),
      userId: currentUser.id,
      category,
      metadata,
    }

    setFiles((prevFiles) => [...prevFiles, newFile])
    return newFile
  }

  // Remove a file
  const removeFile = (fileId: string) => {
    setFiles((prevFiles) => {
      const fileToRemove = prevFiles.find((file) => file.id === fileId)

      // Revoke the object URL to free up memory
      if (fileToRemove && fileToRemove.url.startsWith("blob:")) {
        URL.revokeObjectURL(fileToRemove.url)
      }

      return prevFiles.filter((file) => file.id !== fileId)
    })
  }

  // Get files by category
  const getFilesByCategory = (category: StoredFile["category"]) => {
    return files.filter((file) => file.category === category)
  }

  // Get file by ID
  const getFileById = (fileId: string) => {
    return files.find((file) => file.id === fileId)
  }

  const value = {
    files,
    addFile,
    removeFile,
    getFilesByCategory,
    getFileById,
    isLoading,
  }

  return <StorageContext.Provider value={value}>{children}</StorageContext.Provider>
}

export function useStorage() {
  const context = useContext(StorageContext)
  if (context === undefined) {
    throw new Error("useStorage must be used within a StorageProvider")
  }
  return context
}
