"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, FileText, Filter, Plus, Search, Star } from "lucide-react"
import { getAllMaterials } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"

export default function MaterialsPage() {
  const router = useRouter()
  const [materials, setMaterials] = useState([])
  const [filteredMaterials, setFilteredMaterials] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [sortBy, setSortBy] = useState("newest")

  useEffect(() => {
    async function loadMaterials() {
      try {
        const data = await getAllMaterials()
        setMaterials(data)
        setFilteredMaterials(data)
      } catch (error) {
        console.error("Failed to load materials:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadMaterials()
  }, [])

  useEffect(() => {
    // Filter materials based on search query and active tab
    let filtered = [...materials]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (material) =>
          material.title.toLowerCase().includes(query) ||
          material.description.toLowerCase().includes(query) ||
          material.course.toLowerCase().includes(query),
      )
    }

    if (activeTab !== "all") {
      filtered = filtered.filter((material) => material.type === activeTab)
    }

    // Sort materials
    if (sortBy === "newest") {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    } else if (sortBy === "oldest") {
      filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    } else if (sortBy === "rating") {
      filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    }

    setFilteredMaterials(filtered)
  }, [materials, searchQuery, activeTab, sortBy])

  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  const getMaterialIcon = (type) => {
    switch (type) {
      case "textbook":
        return <BookOpen className="h-12 w-12 text-muted-foreground" />
      case "notes":
      case "study_guide":
      case "practice_problems":
      default:
        return <FileText className="h-12 w-12 text-muted-foreground" />
    }
  }

  // Sample materials for demonstration
  const sampleMaterials = [
    {
      id: "material_1",
      title: "Calculus: Early Transcendentals",
      type: "textbook",
      course: "MATH 101",
      description: "8th Edition by James Stewart. Good condition with minimal highlighting.",
      userName: "Alex Johnson",
      createdAt: "2023-03-15T12:00:00Z",
      rating: 4.5,
      reviewCount: 12,
    },
    {
      id: "material_2",
      title: "Organic Chemistry Study Notes",
      type: "notes",
      course: "CHEM 201",
      description: "Comprehensive notes covering all topics from the semester.",
      userName: "Maria Garcia",
      createdAt: "2023-03-18T14:30:00Z",
      rating: 5,
      reviewCount: 8,
    },
    {
      id: "material_3",
      title: "Physics Problem Set Solutions",
      type: "practice_problems",
      course: "PHYS 101",
      description: "Worked solutions for all problem sets from Physics 101.",
      userName: "David Kim",
      createdAt: "2023-03-10T09:15:00Z",
      rating: 4,
      reviewCount: 5,
    },
    {
      id: "material_4",
      title: "Introduction to Psychology",
      type: "study_guide",
      course: "PSYCH 101",
      description: "Comprehensive study guide covering all major topics in Intro to Psychology.",
      userName: "Emily Wilson",
      createdAt: "2023-03-12T16:45:00Z",
      rating: 4.2,
      reviewCount: 7,
    },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Study Materials</h1>
          <Link href="/materials/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          </Link>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-64 space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search materials..."
                className="pl-8"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center">
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Sort By</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest First</SelectItem>
                      <SelectItem value="oldest">Oldest First</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="all">All Materials</TabsTrigger>
                <TabsTrigger value="textbook">Textbooks</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="study_guide">Study Guides</TabsTrigger>
                <TabsTrigger value="practice_problems">Practice Problems</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="space-y-4">
                {isLoading ? (
                  <div className="text-center py-12">
                    <p>Loading materials...</p>
                  </div>
                ) : filteredMaterials.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {/* Use actual filtered materials in a real app */}
                    {sampleMaterials.map((material) => (
                      <Card key={material.id} className="overflow-hidden">
                        <div className="aspect-video bg-muted flex items-center justify-center">
                          {getMaterialIcon(material.type)}
                        </div>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">{material.title}</CardTitle>
                          <CardDescription>
                            {material.course} • {material.userName}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-2">{material.description}</p>
                          {material.rating && (
                            <div className="flex items-center mt-2">
                              <div className="flex">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-3 w-3 ${i < Math.round(material.rating) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"}`}
                                  />
                                ))}
                              </div>
                              <span className="ml-1 text-xs text-muted-foreground">({material.reviewCount})</span>
                            </div>
                          )}
                        </CardContent>
                        <CardFooter>
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => router.push(`/materials/${material.id}`)}
                          >
                            View Details
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-lg font-medium">No materials found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filters</p>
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
