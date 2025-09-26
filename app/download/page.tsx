"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/use-toast"
import { Apple, BookOpen, Download, Laptop, Loader2, Smartphone, ComputerIcon as Windows } from "lucide-react"
import DashboardHeader from "@/components/dashboard-header"

export default function DownloadPage() {
  const [isDownloading, setIsDownloading] = useState(false)
  const [activeTab, setActiveTab] = useState("desktop")

  const handleDownload = (platform: string) => {
    setIsDownloading(true)

    // Simulate download
    setTimeout(() => {
      setIsDownloading(false)

      toast({
        title: "Download started",
        description: `ShareMet for ${platform} is being downloaded.`,
      })
    }, 2000)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">Download ShareMet</h1>
            <p className="text-muted-foreground">
              Access your study materials anytime, anywhere with our desktop and mobile apps
            </p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="w-full max-w-md mx-auto grid grid-cols-2">
              <TabsTrigger value="desktop" className="flex items-center justify-center">
                <Laptop className="mr-2 h-4 w-4" />
                Desktop
              </TabsTrigger>
              <TabsTrigger value="mobile" className="flex items-center justify-center">
                <Smartphone className="mr-2 h-4 w-4" />
                Mobile
              </TabsTrigger>
            </TabsList>

            <TabsContent value="desktop" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Windows className="mr-2 h-5 w-5" />
                      Windows
                    </CardTitle>
                    <CardDescription>For Windows 10 and above</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm">Version: 1.2.0</p>
                      <p className="text-sm">Size: 45.2 MB</p>
                      <p className="text-sm">Released: March 1, 2025</p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" onClick={() => handleDownload("Windows")} disabled={isDownloading}>
                      {isDownloading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="mr-2 h-4 w-4" />
                          Download for Windows
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Apple className="mr-2 h-5 w-5" />
                      macOS
                    </CardTitle>
                    <CardDescription>For macOS 11.0 and above</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm">Version: 1.2.0</p>
                      <p className="text-sm">Size: 48.7 MB</p>
                      <p className="text-sm">Released: March 1, 2025</p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" onClick={() => handleDownload("macOS")} disabled={isDownloading}>
                      {isDownloading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="mr-2 h-4 w-4" />
                          Download for macOS
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              </div>

              <div className="bg-muted rounded-lg p-6">
                <h3 className="text-lg font-medium mb-4">System Requirements</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">Windows</h4>
                    <ul className="space-y-1 text-sm">
                      <li>Windows 10 or later</li>
                      <li>4GB RAM minimum</li>
                      <li>500MB free disk space</li>
                      <li>1280 x 720 screen resolution</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">macOS</h4>
                    <ul className="space-y-1 text-sm">
                      <li>macOS 11.0 (Big Sur) or later</li>
                      <li>4GB RAM minimum</li>
                      <li>500MB free disk space</li>
                      <li>1280 x 720 screen resolution</li>
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="mobile" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Apple className="mr-2 h-5 w-5" />
                      iOS
                    </CardTitle>
                    <CardDescription>For iOS 14.0 and above</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm">Version: 1.2.0</p>
                      <p className="text-sm">Size: 32.5 MB</p>
                      <p className="text-sm">Released: March 1, 2025</p>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col space-y-2">
                    <Button className="w-full" onClick={() => handleDownload("iOS")} disabled={isDownloading}>
                      {isDownloading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="mr-2 h-4 w-4" />
                          Download for iOS
                        </>
                      )}
                    </Button>
                    <Button variant="outline" className="w-full" asChild>
                      <a href="https://apps.apple.com" target="_blank" rel="noopener noreferrer">
                        View on App Store
                      </a>
                    </Button>
                  </CardFooter>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mr-2 h-5 w-5"
                      >
                        <path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1" />
                        <polygon points="12 15 17 21 7 21 12 15" />
                      </svg>
                      Android
                    </CardTitle>
                    <CardDescription>For Android 8.0 and above</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm">Version: 1.2.0</p>
                      <p className="text-sm">Size: 28.3 MB</p>
                      <p className="text-sm">Released: March 1, 2025</p>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-col space-y-2">
                    <Button className="w-full" onClick={() => handleDownload("Android")} disabled={isDownloading}>
                      {isDownloading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="mr-2 h-4 w-4" />
                          Download APK
                        </>
                      )}
                    </Button>
                    <Button variant="outline" className="w-full" asChild>
                      <a href="https://play.google.com" target="_blank" rel="noopener noreferrer">
                        View on Play Store
                      </a>
                    </Button>
                  </CardFooter>
                </Card>
              </div>

              <div className="bg-muted rounded-lg p-6">
                <h3 className="text-lg font-medium mb-4">Mobile Features</h3>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <span className="mr-2 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      ✓
                    </span>
                    <span>Scan documents with your phone camera</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      ✓
                    </span>
                    <span>Access your materials offline</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      ✓
                    </span>
                    <span>Receive notifications for new requests and messages</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      ✓
                    </span>
                    <span>Share materials directly from your device</span>
                  </li>
                </ul>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-12 text-center">
            <h2 className="text-2xl font-bold mb-4">Why Download ShareMet?</h2>
            <div className="grid gap-6 md:grid-cols-3 mt-6">
              <div className="flex flex-col items-center p-4">
                <div className="bg-primary/10 p-3 rounded-full mb-4">
                  <Laptop className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">Work Offline</h3>
                <p className="text-sm text-center text-muted-foreground">
                  Access your materials even without an internet connection
                </p>
              </div>
              <div className="flex flex-col items-center p-4">
                <div className="bg-primary/10 p-3 rounded-full mb-4">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">Better Organization</h3>
                <p className="text-sm text-center text-muted-foreground">
                  Organize your materials with advanced tools and features
                </p>
              </div>
              <div className="flex flex-col items-center p-4">
                <div className="bg-primary/10 p-3 rounded-full mb-4">
                  <Download className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">Faster Experience</h3>
                <p className="text-sm text-center text-muted-foreground">
                  Enjoy a smoother, faster experience than the web version
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
