"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { BookOpen, Calendar, FileText, Star, User } from "lucide-react"
import { getMaterialById, createMaterialRequest, getMaterialFeedback } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"
import FeedbackForm from "@/components/feedback-form"

export default function MaterialDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [material, setMaterial] = useState(null)
  const [feedback, setFeedback] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [requestMessage, setRequestMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Provide default values to prevent null reference errors
  useEffect(() => {
    if (!material) {
      setMaterial({
        id: "",
        title: "",
        type: "",
        course: "",
        description: "",
        files: [],
        userId: "",
        userName: "",
        createdAt: new Date().toISOString(),
        status: "available",
        rating: null,
        reviewCount: 0,
      })
    }
  }, [material])

  useEffect(() => {
    async function loadData() {
      try {
        // In a real app, this would fetch the actual material
        const materialData = await getMaterialById(params.id)

        if (!materialData) {
          toast({
            title: "Material not found",
            description: "The requested material could not be found.",
            variant: "destructive",
          })
          router.push("/materials")
          return
        }

        setMaterial(materialData)
        setFeedback(await getMaterialFeedback(params.id))
      } catch (error) {
        console.error("Failed to load material:", error)
        toast({
          title: "Error",
          description: "Failed to load material details.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [params.id, router])

  const handleRequestSubmit = async () => {
    if (!requestMessage.trim()) {
      toast({
        title: "Message required",
        description: "Please provide a message for your request.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      await createMaterialRequest(params.id, requestMessage)
      toast({
        title: "Request sent!",
        description: "Your request has been sent to the material owner.",
      })
      setRequestMessage("")
    } catch (error) {
      console.error("Failed to send request:", error)
      toast({
        title: "Error",
        description: "Failed to send request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading || !material) {
    return (
      <div className="flex min-h-screen flex-col">
        <DashboardHeader />
        <main className="flex-1 container py-6">
          <div className="flex justify-center items-center h-full">
            <p>Loading material details...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">{material.title}</CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>Shared by {material.userName}</span>
                  <span className="mx-2">•</span>
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(material.createdAt).toLocaleDateString()}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">Type:</span>
                  <span className="capitalize">{material.type.replace("_", " ")}</span>
                  <span className="mx-2">•</span>
                  <span className="font-medium">Course:</span>
                  <span>{material.course}</span>
                </div>

                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-muted-foreground">{material.description}</p>
                </div>

                {material.files && material.files.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-2">Files</h3>
                    <div className="grid gap-2">
                      {material.files.map((file, index) => (
                        <div key={index} className="flex items-center p-2 bg-muted rounded-md">
                          <FileText className="h-5 w-5 mr-2 text-muted-foreground" />
                          <span className="text-sm truncate flex-1">{file.name}</span>
                          <Button variant="ghost" size="sm" asChild>
                            <a href={file.url} target="_blank" rel="noopener noreferrer">
                              View
                            </a>
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Reviews and Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                {feedback.length > 0 ? (
                  <div className="space-y-4">
                    {feedback.map((item) => (
                      <div key={item.id} className="border-b pb-4 last:border-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{item.userName}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${i < item.rating ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm">{item.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Star className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-lg font-medium">No reviews yet</h3>
                    <p className="text-muted-foreground">Be the first to review this material</p>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full">Leave Feedback</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Leave Feedback</DialogTitle>
                      <DialogDescription>
                        Share your experience with this material to help other students.
                      </DialogDescription>
                    </DialogHeader>
                    <FeedbackForm
                      materialId={params.id}
                      onSuccess={() => {
                        // Refresh feedback data
                        getMaterialFeedback(params.id).then((data) => setFeedback(data))
                      }}
                    />
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Request Exchange</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Status:</span>
                  <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">
                    Available
                  </span>
                </div>

                {material.rating !== null && (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Rating:</span>
                    <div className="flex items-center">
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${i < Math.round(material.rating) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`}
                          />
                        ))}
                      </div>
                      <span className="ml-2 text-sm text-muted-foreground">({material.reviewCount})</span>
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  <Textarea
                    placeholder="Write a message to the owner explaining why you need this material..."
                    value={requestMessage}
                    onChange={(e) => setRequestMessage(e.target.value)}
                    rows={4}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" onClick={handleRequestSubmit} disabled={isSubmitting}>
                  {isSubmitting ? "Sending Request..." : "Send Request"}
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Similar Materials</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4">
                  {/* This would be populated with actual similar materials */}
                  <div
                    className="flex items-center gap-3 p-2 hover:bg-muted rounded cursor-pointer"
                    onClick={() => router.push("/materials/similar-1")}
                  >
                    <div className="bg-muted p-2 rounded">
                      <BookOpen className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Advanced Calculus Notes</p>
                      <p className="text-xs text-muted-foreground">Math 201</p>
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-3 p-2 hover:bg-muted rounded cursor-pointer"
                    onClick={() => router.push("/materials/similar-2")}
                  >
                    <div className="bg-muted p-2 rounded">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Calculus Problem Set</p>
                      <p className="text-xs text-muted-foreground">Math 101</p>
                    </div>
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
