"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, FileText, SearchIcon } from "lucide-react"
import DashboardHeader from "@/components/dashboard-header"
import { searchMaterials } from "@/lib/actions/material-actions"

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [filters, setFilters] = useState({
    types: [],
    subjects: [],
  })

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const searchResults = await searchMaterials(query, filters)
      setResults(searchResults)
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleFilter = (category: string, value: string) => {
    setFilters((prev) => {
      const current = prev[category] || []
      return {
        ...prev,
        [category]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
      }
    })
  }

  // Sample results for demonstration
  const sampleResults = [
    {
      id: 1,
      title: "Calculus: Early Transcendentals",
      type: "textbook",
      description: "8th Edition by James Stewart. Good condition with minimal highlighting.",
      user: "Alex Johnson",
      date: "2 weeks ago",
    },
    {
      id: 2,
      title: "Organic Chemistry Study Notes",
      type: "notes",
      description: "Comprehensive notes covering all topics from the semester.",
      user: "Maria Garcia",
      date: "3 days ago",
    },
    {
      id: 3,
      title: "Physics Problem Set Solutions",
      type: "practice_problems",
      description: "Worked solutions for all problem sets from Physics 101.",
      user: "David Kim",
      date: "1 week ago",
    },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="md:w-1/4">
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Material Type</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="type-textbook"
                        checked={filters.types.includes("textbook")}
                        onCheckedChange={() => toggleFilter("types", "textbook")}
                      />
                      <Label htmlFor="type-textbook">Textbooks</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="type-notes"
                        checked={filters.types.includes("notes")}
                        onCheckedChange={() => toggleFilter("types", "notes")}
                      />
                      <Label htmlFor="type-notes">Notes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="type-practice"
                        checked={filters.types.includes("practice_problems")}
                        onCheckedChange={() => toggleFilter("types", "practice_problems")}
                      />
                      <Label htmlFor="type-practice">Practice Problems</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="type-guide"
                        checked={filters.types.includes("study_guide")}
                        onCheckedChange={() => toggleFilter("types", "study_guide")}
                      />
                      <Label htmlFor="type-guide">Study Guides</Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-medium">Subject Area</h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="subject-math"
                        checked={filters.subjects.includes("math")}
                        onCheckedChange={() => toggleFilter("subjects", "math")}
                      />
                      <Label htmlFor="subject-math">Mathematics</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="subject-science"
                        checked={filters.subjects.includes("science")}
                        onCheckedChange={() => toggleFilter("subjects", "science")}
                      />
                      <Label htmlFor="subject-science">Science</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="subject-cs"
                        checked={filters.subjects.includes("computer_science")}
                        onCheckedChange={() => toggleFilter("subjects", "computer_science")}
                      />
                      <Label htmlFor="subject-cs">Computer Science</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="subject-humanities"
                        checked={filters.subjects.includes("humanities")}
                        onCheckedChange={() => toggleFilter("subjects", "humanities")}
                      />
                      <Label htmlFor="subject-humanities">Humanities</Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:w-3/4">
            <div className="mb-6">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search for textbooks, notes, study guides..."
                    className="pl-8"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Searching..." : "Search"}
                </Button>
              </form>
            </div>

            <Tabs defaultValue="all" className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">All Results</TabsTrigger>
                <TabsTrigger value="textbooks">Textbooks</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="practice">Practice Materials</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4">
                <div className="grid gap-4">
                  {sampleResults.map((result) => (
                    <Card key={result.id}>
                      <div className="flex flex-col md:flex-row">
                        <div className="md:w-1/4 p-4 flex items-center justify-center bg-muted rounded-l-lg">
                          {result.type === "textbook" ? (
                            <BookOpen className="h-16 w-16 text-muted-foreground" />
                          ) : (
                            <FileText className="h-16 w-16 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1">
                          <CardHeader>
                            <CardTitle>{result.title}</CardTitle>
                            <CardDescription>
                              Shared by {result.user} • {result.date}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <p>{result.description}</p>
                          </CardContent>
                          <CardFooter className="flex justify-between">
                            <Button variant="outline">View Details</Button>
                            <Button>Request Exchange</Button>
                          </CardFooter>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="textbooks" className="space-y-4">
                <div className="grid gap-4">
                  {sampleResults
                    .filter((result) => result.type === "textbook")
                    .map((result) => (
                      <Card key={result.id}>
                        <div className="flex flex-col md:flex-row">
                          <div className="md:w-1/4 p-4 flex items-center justify-center bg-muted rounded-l-lg">
                            <BookOpen className="h-16 w-16 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <CardHeader>
                              <CardTitle>{result.title}</CardTitle>
                              <CardDescription>
                                Shared by {result.user} • {result.date}
                              </CardDescription>
                            </CardHeader>
                            <CardContent>
                              <p>{result.description}</p>
                            </CardContent>
                            <CardFooter className="flex justify-between">
                              <Button variant="outline">View Details</Button>
                              <Button>Request Exchange</Button>
                            </CardFooter>
                          </div>
                        </div>
                      </Card>
                    ))}
                </div>
              </TabsContent>

              <TabsContent value="notes" className="space-y-4">
                <div className="grid gap-4">
                  {sampleResults
                    .filter((result) => result.type === "notes")
                    .map((result) => (
                      <Card key={result.id}>
                        <div className="flex flex-col md:flex-row">
                          <div className="md:w-1/4 p-4 flex items-center justify-center bg-muted rounded-l-lg">
                            <FileText className="h-16 w-16 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <CardHeader>
                              <CardTitle>{result.title}</CardTitle>
                              <CardDescription>
                                Shared by {result.user} • {result.date}
                              </CardDescription>
                            </CardHeader>
                            <CardContent>
                              <p>{result.description}</p>
                            </CardContent>
                            <CardFooter className="flex justify-between">
                              <Button variant="outline">View Details</Button>
                              <Button>Request Exchange</Button>
                            </CardFooter>
                          </div>
                        </div>
                      </Card>
                    ))}
                </div>
              </TabsContent>

              <TabsContent value="practice" className="space-y-4">
                <div className="grid gap-4">
                  {sampleResults
                    .filter((result) => result.type === "practice_problems")
                    .map((result) => (
                      <Card key={result.id}>
                        <div className="flex flex-col md:flex-row">
                          <div className="md:w-1/4 p-4 flex items-center justify-center bg-muted rounded-l-lg">
                            <FileText className="h-16 w-16 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <CardHeader>
                              <CardTitle>{result.title}</CardTitle>
                              <CardDescription>
                                Shared by {result.user} • {result.date}
                              </CardDescription>
                            </CardHeader>
                            <CardContent>
                              <p>{result.description}</p>
                            </CardContent>
                            <CardFooter className="flex justify-between">
                              <Button variant="outline">View Details</Button>
                              <Button>Request Exchange</Button>
                            </CardFooter>
                          </div>
                        </div>
                      </Card>
                    ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  )
}
