"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, ExternalLink, FileText, Globe, Loader2, Search } from "lucide-react"
import { searchMaterials, searchWeb } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"

export default function WebSearchPage() {
  const [query, setQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [platformResults, setPlatformResults] = useState([])
  const [webResults, setWebResults] = useState([])
  const [searchHistory, setSearchHistory] = useState([])
  const [activeTab, setActiveTab] = useState("all")

  const handleSearch = async (e) => {
    e.preventDefault()

    if (!query.trim()) return

    setIsSearching(true)

    try {
      // Search platform materials
      const materialsResults = await searchMaterials(query)
      setPlatformResults(materialsResults)

      // Search web resources
      const externalResults = await searchWeb(query)
      setWebResults(externalResults)

      // Add to search history
      if (!searchHistory.includes(query)) {
        setSearchHistory((prev) => [query, ...prev].slice(0, 5))
      }
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setIsSearching(false)
    }
  }

  // Sample results for demonstration
  const samplePlatformResults = [
    {
      id: "material_1",
      title: "Calculus: Early Transcendentals",
      type: "textbook",
      description: "8th Edition by James Stewart. Good condition with minimal highlighting.",
      userName: "Alex Johnson",
      createdAt: "2023-03-15T12:00:00Z",
    },
    {
      id: "material_2",
      title: "Organic Chemistry Study Notes",
      type: "notes",
      description: "Comprehensive notes covering all topics from the semester.",
      userName: "Maria Garcia",
      createdAt: "2023-03-18T14:30:00Z",
    },
  ]

  const sampleWebResults = [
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
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Advanced Search</h1>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <form onSubmit={handleSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search for textbooks, notes, study guides, or web resources..."
                    className="pl-8"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={isSearching}>
                  {isSearching ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    "Search"
                  )}
                </Button>
              </form>

              {searchHistory.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-muted-foreground mb-2">Recent searches:</p>
                  <div className="flex flex-wrap gap-2">
                    {searchHistory.map((term, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setQuery(term)
                          // Auto-submit the search
                          searchMaterials(term).then(setPlatformResults)
                          searchWeb(term).then(setWebResults)
                        }}
                      >
                        {term}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {(platformResults.length > 0 || webResults.length > 0 || isSearching) && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList>
                <TabsTrigger value="all">All Results</TabsTrigger>
                <TabsTrigger value="platform">Platform Materials</TabsTrigger>
                <TabsTrigger value="web">Web Resources</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-6">
                {isSearching ? (
                  <div className="text-center py-12">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="mt-2">Searching across platform and web resources...</p>
                  </div>
                ) : (
                  <>
                    <div>
                      <h2 className="text-xl font-bold mb-4 flex items-center">
                        <BookOpen className="mr-2 h-5 w-5" />
                        Platform Materials
                      </h2>
                      {samplePlatformResults.length > 0 ? (
                        <div className="grid gap-4">
                          {samplePlatformResults.map((result) => (
                            <Card key={result.id}>
                              <CardHeader className="pb-2">
                                <CardTitle className="text-lg">{result.title}</CardTitle>
                                <CardDescription>
                                  Shared by {result.userName} • {new Date(result.createdAt).toLocaleDateString()}
                                </CardDescription>
                              </CardHeader>
                              <CardContent>
                                <p className="text-sm text-muted-foreground">{result.description}</p>
                              </CardContent>
                              <CardFooter>
                                <Button variant="outline" asChild>
                                  <Link href={`/materials/${result.id}`}>View Details</Link>
                                </Button>
                              </CardFooter>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <Card>
                          <CardContent className="py-6 text-center">
                            <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
                            <p className="mt-2">No platform materials found for "{query}"</p>
                          </CardContent>
                        </Card>
                      )}
                    </div>

                    <div>
                      <h2 className="text-xl font-bold mb-4 flex items-center">
                        <Globe className="mr-2 h-5 w-5" />
                        Web Resources
                      </h2>
                      {sampleWebResults.length > 0 ? (
                        <div className="grid gap-4">
                          {sampleWebResults.map((result) => (
                            <Card key={result.id}>
                              <CardHeader className="pb-2">
                                <CardTitle className="text-lg">{result.title}</CardTitle>
                                <CardDescription>{result.source}</CardDescription>
                              </CardHeader>
                              <CardContent>
                                <p className="text-sm text-muted-foreground">{result.description}</p>
                              </CardContent>
                              <CardFooter>
                                <Button variant="outline" className="flex items-center" asChild>
                                  <a href={result.url} target="_blank" rel="noopener noreferrer">
                                    Visit Resource
                                    <ExternalLink className="ml-2 h-4 w-4" />
                                  </a>
                                </Button>
                              </CardFooter>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <Card>
                          <CardContent className="py-6 text-center">
                            <Globe className="mx-auto h-8 w-8 text-muted-foreground" />
                            <p className="mt-2">No web resources found for "{query}"</p>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </>
                )}
              </TabsContent>

              <TabsContent value="platform" className="space-y-4">
                {isSearching ? (
                  <div className="text-center py-12">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="mt-2">Searching platform materials...</p>
                  </div>
                ) : samplePlatformResults.length > 0 ? (
                  <div className="grid gap-4">
                    {samplePlatformResults.map((result) => (
                      <Card key={result.id}>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">{result.title}</CardTitle>
                          <CardDescription>
                            Shared by {result.userName} • {new Date(result.createdAt).toLocaleDateString()}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{result.description}</p>
                        </CardContent>
                        <CardFooter>
                          <Button variant="outline" asChild>
                            <Link href={`/materials/${result.id}`}>View Details</Link>
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-lg font-medium">No platform materials found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search terms or check the web resources tab
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="web" className="space-y-4">
                {isSearching ? (
                  <div className="text-center py-12">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="mt-2">Searching web resources...</p>
                  </div>
                ) : sampleWebResults.length > 0 ? (
                  <div className="grid gap-4">
                    {sampleWebResults.map((result) => (
                      <Card key={result.id}>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg">{result.title}</CardTitle>
                          <CardDescription>{result.source}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground">{result.description}</p>
                        </CardContent>
                        <CardFooter>
                          <Button variant="outline" className="flex items-center" asChild>
                            <a href={result.url} target="_blank" rel="noopener noreferrer">
                              Visit Resource
                              <ExternalLink className="ml-2 h-4 w-4" />
                            </a>
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Globe className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-2 text-lg font-medium">No web resources found</h3>
                    <p className="text-muted-foreground">
                      Try adjusting your search terms or check the platform materials tab
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
    </div>
  )
}
