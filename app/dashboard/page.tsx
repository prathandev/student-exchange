"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, FileText, MessageSquare, Plus, Star } from "lucide-react"
import { getUserMaterials, getUserRequests } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"

export default function DashboardPage() {
  const [materials, setMaterials] = useState([])
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const materialsData = await getUserMaterials()
        const requestsData = await getUserRequests()
        setMaterials(materialsData)
        setRequests(requestsData)
      } catch (error) {
        console.error("Failed to load dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Link href="/materials/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Materials Shared</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{materials.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{requests.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4.8/5</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="materials" className="space-y-4">
          <TabsList>
            <TabsTrigger value="materials">My Materials</TabsTrigger>
            <TabsTrigger value="requests">My Requests</TabsTrigger>
            <TabsTrigger value="exchanges">Exchanges</TabsTrigger>
          </TabsList>
          <TabsContent value="materials" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-6">Loading your materials...</div>
            ) : materials.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* This would map through actual materials */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Calculus Textbook</CardTitle>
                    <CardDescription>8th Edition, James Stewart</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between text-sm">
                      <span>Listed: 2 weeks ago</span>
                      <span className="text-green-600">Available</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Physics Notes</CardTitle>
                    <CardDescription>Mechanics and Thermodynamics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between text-sm">
                      <span>Listed: 3 days ago</span>
                      <span className="text-green-600">Available</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-6">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-lg font-medium">No materials yet</h3>
                <p className="text-muted-foreground">Share your first study material to help other students.</p>
                <Link href="/materials/new" className="mt-4 inline-block">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Material
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
          <TabsContent value="requests" className="space-y-4">
            {isLoading ? (
              <div className="text-center py-6">Loading your requests...</div>
            ) : requests.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* This would map through actual requests */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Organic Chemistry Textbook</CardTitle>
                    <CardDescription>Looking for 7th Edition by Brown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between text-sm">
                      <span>Requested: 1 week ago</span>
                      <span className="text-amber-600">Pending</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="text-center py-6">
                <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-2 text-lg font-medium">No requests yet</h3>
                <p className="text-muted-foreground">Create a request for materials you need for your studies.</p>
                <Link href="/requests/new" className="mt-4 inline-block">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Request
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
          <TabsContent value="exchanges" className="space-y-4">
            <div className="text-center py-6">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-lg font-medium">No active exchanges</h3>
              <p className="text-muted-foreground">
                When you exchange materials with other students, they will appear here.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
