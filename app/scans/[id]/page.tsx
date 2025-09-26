"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { ArrowLeft, Calendar, Download, Edit, FileText, Loader2, Save, Share2, Tag, Trash2, X } from "lucide-react"
import { updateScannedDocument, deleteScannedDocument } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"

export default function ScannedDocumentDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [document, setDocument] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editedText, setEditedText] = useState("")
  const [newTag, setNewTag] = useState("")
  const [tags, setTags] = useState([])
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    async function loadDocument() {
      try {
        // In a real app, this would fetch the actual document
        // For demo, we'll use a mock document
        await new Promise((resolve) => setTimeout(resolve, 1000))

        // Attempt to get the document by ID (in a real app)
        // const documentData = await getScannedDocumentById(params.id)

        // If no document is found, show an error and redirect
        // if (!documentData) {
        //   toast({
        //     title: "Document not found",
        //     description: "The requested document could not be found.",
        //     variant: "destructive",
        //   })
        //   router.push("/scans")
        //   return
        // }

        const mockDocument = {
          id: params.id,
          fileName: "calculus_notes.pdf",
          fileType: "application/pdf",
          fileSize: 2500000,
          text: "Calculus notes covering derivatives, integrals, and applications. This document contains important formulas and examples for solving calculus problems. Topics include: limits, continuity, differentiation rules, integration techniques, and applications to physics and engineering.",
          userId: "user_1",
          userName: "Current User",
          createdAt: "2023-03-15T12:00:00Z",
          url: "/api/scans/calculus_notes.pdf",
          tags: ["calculus", "math", "notes"],
          isProcessed: true,
        }

        setDocument(mockDocument)
        setEditedText(mockDocument.text)
        setTags(mockDocument.tags || [])
      } catch (error) {
        console.error("Failed to load document:", error)
        toast({
          title: "Error",
          description: "Failed to load the document. Please try again.",
          variant: "destructive",
        })
        router.push("/scans")
      } finally {
        setIsLoading(false)
      }
    }

    loadDocument()
  }, [params.id, router])

  const handleSave = async () => {
    setIsSaving(true)

    try {
      // In a real app, this would update the actual document
      await updateScannedDocument(params.id, {
        text: editedText,
        tags: tags,
      })

      // Update local state
      setDocument({
        ...document,
        text: editedText,
        tags: tags,
      })

      setIsEditing(false)

      toast({
        title: "Document updated",
        description: "Your changes have been saved successfully.",
      })
    } catch (error) {
      console.error("Failed to update document:", error)
      toast({
        title: "Error",
        description: "Failed to save changes. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      setIsDeleting(true)

      try {
        await deleteScannedDocument(params.id)

        toast({
          title: "Document deleted",
          description: "The document has been deleted successfully.",
        })

        router.push("/scans")
      } catch (error) {
        console.error("Failed to delete document:", error)
        toast({
          title: "Error",
          description: "Failed to delete the document. Please try again.",
          variant: "destructive",
        })
        setIsDeleting(false)
      }
    }
  }

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const getFileIcon = (fileType) => {
    if (fileType === "application/pdf") {
      return <FileText className="h-16 w-16 text-red-500" />
    } else if (fileType?.startsWith("image/")) {
      return <FileText className="h-16 w-16 text-blue-500" />
    } else {
      return <FileText className="h-16 w-16 text-muted-foreground" />
    }
  }

  if (isLoading || !document) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardHeader />
        <main className="flex-1 container py-6">
          <div className="flex justify-center items-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="ml-2">Loading document...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.push("/scans")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Documents
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl">{document.fileName}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      <span>Scanned on {new Date(document.createdAt).toLocaleDateString()}</span>
                      <span className="mx-1">•</span>
                      <span>{(document.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsEditing(false)
                            setEditedText(document.text)
                            setTags(document.tags || [])
                          }}
                        >
                          Cancel
                        </Button>
                        <Button size="sm" onClick={handleSave} disabled={isSaving}>
                          {isSaving ? (
                            <>
                              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="mr-2 h-3 w-3" />
                              Save
                            </>
                          )}
                        </Button>
                      </>
                    ) : (
                      <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Edit className="mr-2 h-3 w-3" />
                        Edit
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-muted rounded-md p-4">
                  {isEditing ? (
                    <Textarea
                      value={editedText}
                      onChange={(e) => setEditedText(e.target.value)}
                      rows={10}
                      className="font-mono text-sm"
                    />
                  ) : (
                    <div className="whitespace-pre-wrap font-mono text-sm">{document.text}</div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex items-center mb-2">
                    <Tag className="h-4 w-4 mr-2" />
                    <h3 className="text-sm font-medium">Tags</h3>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Input
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="Add a tag"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault()
                              addTag()
                            }
                          }}
                        />
                        <Button variant="outline" onClick={addTag}>
                          Add
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-2">
                        {tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-muted"
                          >
                            {tag}
                            <button
                              className="ml-1 rounded-full hover:bg-muted-foreground/20"
                              onClick={() => removeTag(tag)}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {document.tags &&
                        document.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      {(!document.tags || document.tags.length === 0) && (
                        <span className="text-sm text-muted-foreground">No tags</span>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Document Preview</CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                {document.fileType === "application/pdf" ? (
                  <div className="w-full h-[500px] bg-muted rounded-md flex items-center justify-center">
                    <p className="text-muted-foreground">PDF preview would be displayed here</p>
                  </div>
                ) : document.fileType?.startsWith("image/") ? (
                  <div className="w-full max-h-[500px] bg-muted rounded-md flex items-center justify-center">
                    <p className="text-muted-foreground">Image preview would be displayed here</p>
                  </div>
                ) : (
                  <div className="w-full h-[200px] bg-muted rounded-md flex items-center justify-center">
                    <p className="text-muted-foreground">Preview not available for this file type</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Document Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full">
                  <Download className="mr-2 h-4 w-4" />
                  Download Document
                </Button>

                <Button variant="outline" className="w-full">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share Document
                </Button>

                <Button variant="destructive" className="w-full" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Document
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Convert to Material</CardTitle>
                <CardDescription>Create a study material from this scanned document</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => {
                    router.push(`/materials/new?fromScan=${params.id}`)
                  }}
                >
                  Create Material
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Related Documents</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-2 hover:bg-muted rounded cursor-pointer">
                  <div className="bg-muted p-2 rounded">
                    <FileText className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">calculus_exercises.pdf</p>
                    <p className="text-xs text-muted-foreground">Scanned 2 days ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-2 hover:bg-muted rounded cursor-pointer">
                  <div className="bg-muted p-2 rounded">
                    <FileText className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">calculus_formula_sheet.jpg</p>
                    <p className="text-xs text-muted-foreground">Scanned 1 week ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
