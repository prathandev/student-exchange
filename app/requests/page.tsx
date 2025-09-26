"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/use-toast"
import { BookOpen, Calendar, Check, MessageSquare, User, X } from "lucide-react"
import { getUserRequests, getIncomingRequests, updateRequestStatus } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"

export default function RequestsPage() {
  const [outgoingRequests, setOutgoingRequests] = useState([])
  const [incomingRequests, setIncomingRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [responseMessage, setResponseMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    async function loadRequests() {
      try {
        const outgoing = await getUserRequests()
        const incoming = await getIncomingRequests()
        setOutgoingRequests(outgoing)
        setIncomingRequests(incoming)
      } catch (error) {
        console.error("Failed to load requests:", error)
        toast({
          title: "Error",
          description: "Failed to load requests. Please try again.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadRequests()
  }, [])

  const handleAccept = async (requestId) => {
    setIsSubmitting(true)

    try {
      await updateRequestStatus(requestId, "accepted")

      // Update local state
      setIncomingRequests((prev) => prev.map((req) => (req.id === requestId ? { ...req, status: "accepted" } : req)))

      toast({
        title: "Request accepted",
        description: "You have accepted the exchange request.",
      })
    } catch (error) {
      console.error("Failed to accept request:", error)
      toast({
        title: "Error",
        description: "Failed to accept request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReject = async (requestId) => {
    setIsSubmitting(true)

    try {
      await updateRequestStatus(requestId, "rejected")

      // Update local state
      setIncomingRequests((prev) => prev.map((req) => (req.id === requestId ? { ...req, status: "rejected" } : req)))

      toast({
        title: "Request rejected",
        description: "You have rejected the exchange request.",
      })
    } catch (error) {
      console.error("Failed to reject request:", error)
      toast({
        title: "Error",
        description: "Failed to reject request. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Sample requests for demonstration
  const sampleOutgoingRequests = [
    {
      id: "request_1",
      materialId: "material_1",
      materialTitle: "Calculus Textbook",
      ownerId: "user_1",
      ownerName: "Alex Johnson",
      status: "pending",
      message: "I need this for my upcoming exam. Would appreciate if you could share it with me.",
      createdAt: "2023-03-15T12:00:00Z",
    },
    {
      id: "request_2",
      materialId: "material_2",
      materialTitle: "Physics Notes",
      ownerId: "user_2",
      ownerName: "Maria Garcia",
      status: "accepted",
      message: "These notes would be really helpful for my project.",
      createdAt: "2023-03-10T09:15:00Z",
    },
    {
      id: "request_3",
      materialId: "material_3",
      materialTitle: "Chemistry Lab Manual",
      ownerId: "user_3",
      ownerName: "David Kim",
      status: "rejected",
      message: "I missed the first few labs and need to catch up.",
      createdAt: "2023-03-05T14:30:00Z",
    },
  ]

  const sampleIncomingRequests = [
    {
      id: "request_4",
      materialId: "material_4",
      materialTitle: "Computer Science Algorithms",
      requesterId: "user_4",
      requesterName: "Emily Wilson",
      status: "pending",
      message: "I'm struggling with algorithms and your notes would be really helpful.",
      createdAt: "2023-03-18T10:00:00Z",
    },
    {
      id: "request_5",
      materialId: "material_5",
      materialTitle: "Biology Study Guide",
      requesterId: "user_5",
      requesterName: "James Brown",
      status: "pending",
      message: "Your study guide has great reviews. Would you be willing to share it?",
      createdAt: "2023-03-17T16:45:00Z",
    },
  ]

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-yellow-100 text-yellow-800">
            Pending
          </span>
        )
      case "accepted":
        return (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">
            Accepted
          </span>
        )
      case "rejected":
        return (
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-red-100 text-red-800">
            Rejected
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <h1 className="text-3xl font-bold mb-6">Material Requests</h1>

        <Tabs defaultValue="outgoing" className="space-y-6">
          <TabsList>
            <TabsTrigger value="outgoing">Outgoing Requests</TabsTrigger>
            <TabsTrigger value="incoming">Incoming Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="outgoing" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12">
                <p>Loading your requests...</p>
              </div>
            ) : sampleOutgoingRequests.length > 0 ? (
              <div className="grid gap-4">
                {sampleOutgoingRequests.map((request) => (
                  <Card key={request.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>{request.materialTitle}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <User className="h-3 w-3" />
                            <span>Requested from {request.ownerName}</span>
                            <span className="mx-1">•</span>
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                          </CardDescription>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-muted p-3 rounded-md text-sm">
                        <p className="font-medium mb-1">Your message:</p>
                        <p>{request.message}</p>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      {request.status === "accepted" && (
                        <Button variant="outline" className="w-full">
                          View Exchange Details
                        </Button>
                      )}
                      {request.status === "pending" && (
                        <Button variant="outline" className="w-full text-red-600 hover:text-red-700">
                          Cancel Request
                        </Button>
                      )}
                      {request.status === "rejected" && (
                        <Button variant="outline" className="w-full">
                          Send New Request
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-lg font-medium">No outgoing requests yet</h3>
                <p className="text-muted-foreground">
                  When you request materials from other students, they will appear here.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="incoming" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-12">
                <p>Loading incoming requests...</p>
              </div>
            ) : sampleIncomingRequests.length > 0 ? (
              <div className="grid gap-4">
                {sampleIncomingRequests.map((request) => (
                  <Card key={request.id}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>{request.materialTitle}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <User className="h-3 w-3" />
                            <span>Requested by {request.requesterName}</span>
                            <span className="mx-1">•</span>
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                          </CardDescription>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-muted p-3 rounded-md text-sm">
                        <p className="font-medium mb-1">Request message:</p>
                        <p>{request.message}</p>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-end gap-2">
                      {request.status === "pending" && (
                        <>
                          <Button
                            variant="outline"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleReject(request.id)}
                            disabled={isSubmitting}
                          >
                            <X className="mr-1 h-4 w-4" />
                            Decline
                          </Button>
                          <Button onClick={() => handleAccept(request.id)} disabled={isSubmitting}>
                            <Check className="mr-1 h-4 w-4" />
                            Accept
                          </Button>
                        </>
                      )}
                      {request.status !== "pending" && <Button variant="outline">View Details</Button>}
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-lg font-medium">No incoming requests</h3>
                <p className="text-muted-foreground">
                  When other students request your materials, they will appear here.
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
