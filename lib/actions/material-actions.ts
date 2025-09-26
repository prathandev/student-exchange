"use server"

import { requireAuth } from "./user-actions"
import { revalidatePath } from "next/cache"
import { sanitizeInput } from "@/lib/security"

// In a real application, you would use a database
// This is a simplified mock implementation with in-memory storage

// Mock database
const materials = []
const requests = []
const feedback = []
const scannedDocuments = []

export async function createMaterial(formData: FormData) {
  const user = await requireAuth()

  // Process the form data
  const title = sanitizeInput(formData.get("title") as string)
  const type = formData.get("type") as string
  const course = sanitizeInput(formData.get("course") as string)
  const description = sanitizeInput(formData.get("description") as string)

  // Process files
  const fileCount = Number.parseInt(formData.get("fileCount") as string) || 0
  const files = []

  for (let i = 0; i < fileCount; i++) {
    const file = formData.get(`file-${i}`) as File
    if (file) {
      // In a real app, you would upload this file to storage
      // and save the URL/reference
      files.push({
        id: `file_${Date.now()}_${i}`,
        name: file.name,
        size: file.size,
        type: file.type,
        // In a real app, this would be the URL to the stored file
        url: `/api/files/${Date.now()}-${file.name}`,
      })
    }
  }

  // Create the material object
  const material = {
    id: `material_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    title,
    type,
    course,
    description,
    files,
    userId: user.id,
    userName: user.name,
    createdAt: new Date().toISOString(),
    status: "available",
    rating: null,
    reviewCount: 0,
    views: 0,
    downloads: 0,
    tags: formData.get("tags") ? (formData.get("tags") as string).split(",").map((tag) => tag.trim()) : [],
  }

  // Save to our mock database
  materials.push(material)

  // Revalidate the materials page to reflect changes
  revalidatePath("/materials")
  revalidatePath("/dashboard")

  return { success: true, material }
}

export async function getUserMaterials() {
  const user = await requireAuth()

  // Filter materials by user ID
  return materials.filter((material) => material.userId === user.id)
}

export async function getAllMaterials() {
  // Return all available materials
  return materials.filter((material) => material.status === "available")
}

export async function getMaterialById(id: string) {
  const material = materials.find((material) => material.id === id)

  if (material) {
    // Increment view count
    material.views += 1
  }

  return material || null
}

export async function createMaterialRequest(materialId: string, message: string) {
  const user = await requireAuth()

  const material = await getMaterialById(materialId)
  if (!material) {
    throw new Error("Material not found")
  }

  const request = {
    id: `request_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    materialId,
    materialTitle: material.title,
    requesterId: user.id,
    requesterName: user.name,
    ownerId: material.userId,
    ownerName: material.userName,
    message: sanitizeInput(message),
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: null,
    notes: null,
  }

  // Save to our mock database
  requests.push(request)

  // Revalidate paths
  revalidatePath("/requests")
  revalidatePath("/dashboard")

  return { success: true, request }
}

export async function getUserRequests() {
  const user = await requireAuth()

  // Get requests made by the user
  return requests.filter((request) => request.requesterId === user.id)
}

export async function getIncomingRequests() {
  const user = await requireAuth()

  // Get requests for the user's materials
  return requests.filter((request) => request.ownerId === user.id)
}

export async function updateRequestStatus(requestId: string, status: "accepted" | "rejected", notes?: string) {
  const user = await requireAuth()

  // Find the request
  const requestIndex = requests.findIndex((req) => req.id === requestId)
  if (requestIndex === -1) {
    throw new Error("Request not found")
  }

  // Verify ownership
  if (requests[requestIndex].ownerId !== user.id) {
    throw new Error("Unauthorized")
  }

  // Update status
  requests[requestIndex] = {
    ...requests[requestIndex],
    status,
    updatedAt: new Date().toISOString(),
    notes: notes ? sanitizeInput(notes) : null,
  }

  // If accepted, update material status
  if (status === "accepted") {
    const materialIndex = materials.findIndex((mat) => mat.id === requests[requestIndex].materialId)
    if (materialIndex !== -1) {
      materials[materialIndex] = {
        ...materials[materialIndex],
        status: "exchanging",
      }
    }
  }

  // Revalidate paths
  revalidatePath("/requests")
  revalidatePath("/dashboard")

  return { success: true, request: requests[requestIndex] }
}

export async function searchMaterials(query: string, filters: any = {}) {
  // Get all available materials
  let results = materials.filter((material) => material.status === "available")

  // Apply search query if provided
  if (query) {
    const lowerQuery = query.toLowerCase()
    results = results.filter(
      (material) =>
        material.title.toLowerCase().includes(lowerQuery) ||
        material.description.toLowerCase().includes(lowerQuery) ||
        material.course.toLowerCase().includes(lowerQuery) ||
        (material.tags && material.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))),
    )
  }

  // Apply type filters
  if (filters.types && filters.types.length > 0) {
    results = results.filter((material) => filters.types.includes(material.type))
  }

  // Apply subject filters
  if (filters.subjects && filters.subjects.length > 0) {
    // This assumes materials have a subject field or that course can be mapped to a subject
    results = results.filter((material) => {
      const lowerCourse = material.course.toLowerCase()
      return filters.subjects.some((subject) => lowerCourse.includes(subject.toLowerCase()))
    })
  }

  // Apply date filter
  if (filters.dateRange) {
    const { from, to } = filters.dateRange
    if (from) {
      results = results.filter((material) => new Date(material.createdAt) >= new Date(from))
    }
    if (to) {
      results = results.filter((material) => new Date(material.createdAt) <= new Date(to))
    }
  }

  // Apply rating filter
  if (filters.minRating) {
    results = results.filter((material) => material.rating !== null && material.rating >= filters.minRating)
  }

  return results
}

export async function scanDocument(file: File, text?: string) {
  const user = await requireAuth()

  // In a real app, you would:
  // 1. Upload the file to a document processing service
  // 2. Use OCR to extract text
  // 3. Process and index the content

  const scannedDoc = {
    id: `scan_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    fileName: file.name,
    fileType: file.type,
    fileSize: file.size,
    text: text || "Extracted text would appear here",
    userId: user.id,
    userName: user.name,
    createdAt: new Date().toISOString(),
    url: `/api/scans/${Date.now()}-${file.name}`,
    tags: [],
    isProcessed: true,
  }

  // Save to our mock database
  scannedDocuments.push(scannedDoc)

  // Revalidate paths
  revalidatePath("/scans")

  return { success: true, scan: scannedDoc }
}

export async function getUserScannedDocuments() {
  const user = await requireAuth()

  // Get scanned documents for the current user
  return scannedDocuments.filter((doc) => doc.userId === user.id)
}

export async function getScannedDocumentById(id: string) {
  const user = await requireAuth()

  // Find the document
  const document = scannedDocuments.find((doc) => doc.id === id)

  if (!document) {
    throw new Error("Document not found")
  }

  // Verify ownership
  if (document.userId !== user.id) {
    throw new Error("Unauthorized")
  }

  return document
}

export async function updateScannedDocument(id: string, updates: { text?: string; tags?: string[] }) {
  const user = await requireAuth()

  // Find the document
  const docIndex = scannedDocuments.findIndex((doc) => doc.id === id)

  if (docIndex === -1) {
    throw new Error("Document not found")
  }

  // Verify ownership
  if (scannedDocuments[docIndex].userId !== user.id) {
    throw new Error("Unauthorized")
  }

  // Update document
  scannedDocuments[docIndex] = {
    ...scannedDocuments[docIndex],
    ...updates,
    text: updates.text ? sanitizeInput(updates.text) : scannedDocuments[docIndex].text,
    tags: updates.tags ? updates.tags.map((tag) => sanitizeInput(tag)) : scannedDocuments[docIndex].tags,
  }

  // Revalidate paths
  revalidatePath(`/scans/${id}`)
  revalidatePath("/scans")

  return { success: true, document: scannedDocuments[docIndex] }
}

export async function deleteScannedDocument(id: string) {
  const user = await requireAuth()

  // Find the document
  const docIndex = scannedDocuments.findIndex((doc) => doc.id === id)

  if (docIndex === -1) {
    throw new Error("Document not found")
  }

  // Verify ownership
  if (scannedDocuments[docIndex].userId !== user.id) {
    throw new Error("Unauthorized")
  }

  // Remove document
  scannedDocuments.splice(docIndex, 1)

  // Revalidate paths
  revalidatePath("/scans")

  return { success: true }
}

export async function submitFeedback(materialId: string, rating: number, comment: string) {
  const user = await requireAuth()

  const material = await getMaterialById(materialId)
  if (!material) {
    throw new Error("Material not found")
  }

  // Check if user has already submitted feedback
  const existingFeedback = feedback.find((fb) => fb.materialId === materialId && fb.userId === user.id)

  if (existingFeedback) {
    throw new Error("You have already submitted feedback for this material")
  }

  const feedbackItem = {
    id: `feedback_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    materialId,
    userId: user.id,
    userName: user.name,
    rating,
    comment: sanitizeInput(comment),
    createdAt: new Date().toISOString(),
  }

  // Save to our mock database
  feedback.push(feedbackItem)

  // Update material rating
  const materialFeedback = feedback.filter((fb) => fb.materialId === materialId)
  const totalRating = materialFeedback.reduce((sum, fb) => sum + fb.rating, 0)
  const averageRating = totalRating / materialFeedback.length

  const materialIndex = materials.findIndex((mat) => mat.id === materialId)
  if (materialIndex !== -1) {
    materials[materialIndex] = {
      ...materials[materialIndex],
      rating: averageRating,
      reviewCount: materialFeedback.length,
    }
  }

  // Revalidate paths
  revalidatePath(`/materials/${materialId}`)

  return { success: true, feedback: feedbackItem }
}

export async function getMaterialFeedback(materialId: string) {
  return feedback.filter((fb) => fb.materialId === materialId)
}

// Web search integration
export async function searchWeb(query: string) {
  // In a real app, this would call an external API
  // For demo purposes, return mock results
  await new Promise((resolve) => setTimeout(resolve, 1000))

  return [
    {
      id: "web_1",
      title: "Introduction to Calculus - MIT OpenCourseWare",
      description: "Free calculus textbook and course materials from MIT",
      url: "https://ocw.mit.edu/courses/mathematics/18-01-single-variable-calculus-fall-2006/",
      source: "MIT OpenCourseWare",
    },
    {
      id: "web_2",
      title: "Physics Textbooks - Open Textbook Library",
      description: "Collection of free physics textbooks for undergraduate courses",
      url: "https://open.umn.edu/opentextbooks/subjects/physics",
      source: "Open Textbook Library",
    },
    {
      id: "web_3",
      title: "Chemistry Study Notes - Khan Academy",
      description: "Comprehensive chemistry notes and practice problems",
      url: "https://www.khanacademy.org/science/chemistry",
      source: "Khan Academy",
    },
    {
      id: "web_4",
      title: "Computer Science Tutorials - W3Schools",
      description: "Interactive tutorials for programming and computer science concepts",
      url: "https://www.w3schools.com/",
      source: "W3Schools",
    },
    {
      id: "web_5",
      title: "Biology Study Materials - OpenStax",
      description: "Free, peer-reviewed, openly licensed biology textbooks",
      url: "https://openstax.org/subjects/science",
      source: "OpenStax",
    },
  ]
}

// Download functionality
export async function incrementDownloadCount(materialId: string) {
  const material = materials.find((m) => m.id === materialId)

  if (material) {
    material.downloads += 1
  }

  return { success: true }
}

// Advanced search with AI recommendations
export async function getRecommendedMaterials(userId: string) {
  const user = await requireAuth()

  // In a real app, this would use an AI recommendation system
  // For demo, return some random materials
  const availableMaterials = materials.filter((m) => m.status === "available" && m.userId !== user.id)

  // Shuffle and take up to 5
  return availableMaterials.sort(() => 0.5 - Math.random()).slice(0, 5)
}
