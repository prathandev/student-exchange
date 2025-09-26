"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Download, FileText, Loader2, Plus, Search, Share2, Trash2 } from "lucide-react"
import { getUserScannedDocuments, deleteScannedDocument } from "@/lib/actions/material-actions"
import { toast } from "@/components/ui/use-toast"
import DashboardHeader from "@/components/dashboard-header"

export default function ScannedDocumentsPage() {
  const router = useRouter()
  const [documents, setDocuments] = useState([])
  const [filteredDocuments, setFilteredDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    async function loadDocuments() {
      try {
        const data = await getUserScannedDocuments()
        setDocuments(data)
        setFilteredDocuments(data)
      } catch (error) {
        console.error("Failed to load scanned documents:", error)
        toast({
          title: "Error",
          description: "Failed to load your scanned documents. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadDocuments()
  }, [])

  useEffect(() => {
    // Filter documents based on search query and active tab
    let filtered = [...documents]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (doc) =>
          doc.fileName.toLowerCase().includes(query) ||
          doc.text.toLowerCase().includes(query) ||
          (doc.tags && doc.tags.some((tag) => tag.toLowerCase().includes(query))),
      )
    }

    if (activeTab !== "all") {
      filtered = filtered.filter((doc) => {
        if (activeTab === "pdf") return doc.fileType === "application/pdf"
        if (activeTab === "image") return doc.fileType.startsWith("image/")
        return true
      })
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    setFilteredDocuments(filtered)
  }, [documents, searchQuery, activeTab])

  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      setIsDeleting(true)

      try {
        await deleteScannedDocument(id)
        setDocuments(documents.filter((doc) => doc.id !== id))
        toast({
          title: "Document deleted",
          description: "The scanned document has been deleted successfully.",
        })
      } catch (error) {
        console.error("Failed to delete document:", error)
        toast({
          title: "Error",
          description: "Failed to delete the document. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsDeleting(false)
      }
    }
  }

  // Sample documents for demonstration
  const sampleDocuments = [
    {
      id: "scan_1",
      fileName: "calculus_notes.pdf",
      fileType: "application/pdf",
      fileSize: 2500000,
      text: "Calculus notes covering derivatives, integrals, and applications.",
      userId: "user_1",
      userName: "Current User",
      createdAt: "2023-03-15T12:00:00Z",
      url: "/api/scans/calculus_notes.pdf",
      tags: ["calculus", "math", "notes"],
      isProcessed: true,
    },
    {
      id: "scan_2",
      fileName: "physics_formulas.jpg",
      fileType: "image/jpeg",
      fileSize: 1200000,
      text: "Key physics formulas for mechanics and electromagnetism.",
      userId: "user_1",
      userName: "Current User",
      createdAt: "2023-03-10T09:15:00Z",
      url: "/api/scans/physics_formulas.jpg",
      tags: ["physics", "formulas"],
      isProcessed: true,
    },
    {
      id: "scan_3",
      fileName: "chemistry_lab_report.pdf",
      fileType: "application/pdf",
      fileSize: 3500000,
      text: "Lab report for organic chemistry experiment on synthesis of aspirin.",
      userId: "user_1",
      userName: "Current User",
      createdAt: "2023-03-05T14:30:00Z",
      url: "/api/scans/chemistry_lab_report.pdf",
      tags: ["chemistry", "lab", "report"],
      isProcessed: true,
    },
  ]

  const getFileIcon = (fileType) => {
    if (fileType === "application/pdf") {
      return <FileText className="h-12 w-12 text-red-500" />
    } else if (fileType.startsWith("image/")) {
      return <FileText className="h-12 w-12 text-blue-500" />
    } else {
      return <FileText className="h-12 w-12 text-muted-foreground" />
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Scanned Documents</h1>
          <Button onClick={() => router.push("/scan")}>
            <Plus className="mr-2 h-4 w-4" />
            Scan New Document
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-64 space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search documents..."
                className="pl-8"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Document Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Documents:</span>
                  <span className="text-sm font-medium">{documents.length || sampleDocuments.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">PDF Documents:</span>
                  <span className="text-sm font-medium">
                    {documents.filter((doc) => doc.fileType === "application/pdf").length ||
                      sampleDocuments.filter((doc) => doc.fileType === "application/pdf").length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Image Documents:</span>
                  <span className="text-sm font-medium">
                    {documents.filter((doc) => doc.fileType.startsWith("image/")).length ||
                      sampleDocuments.filter((doc) => doc.fileType.startsWith("image/")).length}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="all">All Documents</TabsTrigger>
                <TabsTrigger value="pdf">PDFs</TabsTrigger>
                <TabsTrigger value="image">Images</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-12">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="mt-2">Loading your scanned documents...</p>
                  </div>
                ) : filteredDocuments.length > 0 || sampleDocuments.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {/* Use actual filtered documents in a real app */}
                    {sampleDocuments.map((doc) => (
                      <Card key={doc.id} className="overflow-hidden">
                        <div className="aspect-video bg-muted flex items-center justify-center">
                          {getFileIcon(doc.fileType)}
                        </div>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg truncate">{doc.fileName}</CardTitle>
                          <CardDescription className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                            <span className="mx-1">•</span>
                            <span>{(doc.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-2">{doc.text}</p>
                          {doc.tags && doc.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {doc.tags.map((tag, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-muted"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </CardContent>
                        <CardFooter className="flex justify-between">
                          <Button variant="outline" size="sm" onClick={() => router.push(`/scans/${doc.id}`)}>
                            View
                          </Button>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Share2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-700"
                              onClick={() => handleDelete(doc.id)}
                              disabled={isDeleting}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-lg font-medium">No scanned documents found</h3>
                    <p className="text-muted-foreground">Scan your first document to get started</p>
                    <Button className="mt-4" onClick={() => router.push("/scan")}>
                      <Plus className="mr-2 h-4 w-4" />
                      Scan New Document
                    </Button>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  )
}
