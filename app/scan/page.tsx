"use client"

import type React from "react"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { Camera, FileText, Loader2, Upload, X } from "lucide-react"
import { createMaterial } from "@/lib/actions/material-actions"
import DashboardHeader from "@/components/dashboard-header"

export default function ScanPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [isScanning, setIsScanning] = useState(false)
  const [scanResults, setScanResults] = useState<Array<{ file: File; text: string }>>([])
  const [activeTab, setActiveTab] = useState("upload")
  const [materialTitle, setMaterialTitle] = useState("")
  const [materialType, setMaterialType] = useState("")
  const [materialCourse, setMaterialCourse] = useState("")
  const [materialDescription, setMaterialDescription] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files)
      setFiles((prev) => [...prev, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleScan = async () => {
    if (files.length === 0) {
      toast({
        title: "No files selected",
        description: "Please select at least one document to scan",
        variant: "destructive",
      })
      return
    }

    setIsScanning(true)
    setScanResults([])

    try {
      // Process each file
      for (const file of files) {
        // In a real app, this would call an OCR service
        // For demo, we'll simulate a scan result after a delay
        await new Promise((resolve) => setTimeout(resolve, 1000))

        const result = {
          file,
          text: `Sample extracted text from ${file.name}. In a real application, this would be the actual text extracted from the document using OCR technology. The text would be searchable and could be used to create study materials.`,
        }

        setScanResults((prev) => [...prev, result])
      }

      setActiveTab("result")
      toast({
        title: "Documents scanned successfully",
        description: `Scanned ${files.length} document(s)`,
      })
    } catch (error) {
      toast({
        title: "Scan failed",
        description: "There was an error scanning your documents",
        variant: "destructive",
      })
    } finally {
      setIsScanning(false)
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      toast({
        title: "Camera access failed",
        description: "Could not access your camera. Please check permissions.",
        variant: "destructive",
      })
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((track) => track.stop())
      videoRef.current.srcObject = null
      setCameraActive(false)
    }
  }

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext("2d")

      if (context) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        context.drawImage(video, 0, 0, canvas.width, canvas.height)

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `scan_${Date.now()}.jpg`, { type: "image/jpeg" })
            setFiles((prev) => [...prev, file])
            stopCamera()
            toast({
              title: "Image captured",
              description: "The image has been added to your files",
            })
          }
        }, "image/jpeg")
      }
    }
  }

  const handleSaveMaterial = async () => {
    if (!materialTitle || !materialType || !materialCourse) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      // Create FormData object
      const formData = new FormData()
      formData.append("title", materialTitle)
      formData.append("type", materialType)
      formData.append("course", materialCourse)
      formData.append("description", materialDescription || "Created from scanned documents")

      // Add files
      formData.append("fileCount", files.length.toString())
      files.forEach((file, i) => {
        formData.append(`file-${i}`, file)
      })

      // Add scan results as metadata
      scanResults.forEach((result, i) => {
        formData.append(`scanText-${i}`, result.text)
      })

      await createMaterial(formData)

      toast({
        title: "Material saved!",
        description: "Your scanned material has been successfully saved.",
      })

      router.push("/materials")
    } catch (error) {
      console.error("Failed to save material:", error)
      toast({
        title: "Error",
        description: "Failed to save material. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <DashboardHeader />
      <main className="flex-1 container py-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">Document Scanner</h1>

          <Card>
            <CardHeader>
              <CardTitle>Scan Documents</CardTitle>
              <CardDescription>
                Upload and scan documents to extract text and create searchable study materials
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                  <TabsTrigger value="upload">Upload</TabsTrigger>
                  <TabsTrigger value="camera">Camera</TabsTrigger>
                  <TabsTrigger value="result" disabled={scanResults.length === 0}>
                    Results
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upload" className="space-y-4">
                  <div
                    className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Input
                      type="file"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/png,image/jpeg,image/jpg,application/pdf"
                      multiple
                    />
                    <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-sm font-medium">Drag and drop files here or click to browse</p>
                    <p className="text-xs text-muted-foreground mt-1">Supported formats: PDF, JPG, PNG</p>
                  </div>

                  {files.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-sm font-medium">Selected Files ({files.length})</h3>
                      <div className="max-h-60 overflow-y-auto space-y-2">
                        {files.map((file, index) => (
                          <div key={index} className="bg-muted p-3 rounded-md flex items-center justify-between">
                            <div className="flex items-center">
                              <FileText className="h-5 w-5 mr-2 text-muted-foreground" />
                              <span className="text-sm truncate max-w-[200px]">{file.name}</span>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button onClick={handleScan} disabled={files.length === 0 || isScanning} className="w-full mt-4">
                    {isScanning ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Scanning {scanResults.length}/{files.length}...
                      </>
                    ) : (
                      "Scan Documents"
                    )}
                  </Button>
                </TabsContent>

                <TabsContent value="camera" className="space-y-4">
                  <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
                    {cameraActive ? (
                      <>
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                          <Button variant="secondary" className="mx-2" onClick={captureImage}>
                            Capture
                          </Button>
                          <Button variant="destructive" className="mx-2" onClick={stopCamera}>
                            Cancel
                          </Button>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full">
                        <Camera className="h-12 w-12 text-muted-foreground mb-4" />
                        <Button onClick={startCamera}>Start Camera</Button>
                      </div>
                    )}
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                </TabsContent>

                <TabsContent value="result" className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium">Scan Results</h3>
                    <div className="max-h-60 overflow-y-auto space-y-4">
                      {scanResults.map((result, index) => (
                        <div key={index} className="border rounded-md p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium">{result.file.name}</h4>
                          </div>
                          <Textarea
                            value={result.text}
                            onChange={(e) => {
                              const newResults = [...scanResults]
                              newResults[index].text = e.target.value
                              setScanResults(newResults)
                            }}
                            rows={4}
                            className="font-mono text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <h3 className="text-lg font-medium mb-4">Save as Study Material</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          placeholder="Give this material a title"
                          value={materialTitle}
                          onChange={(e) => setMaterialTitle(e.target.value)}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="type">Material Type</Label>
                          <Select value={materialType} onValueChange={setMaterialType} required>
                            <SelectTrigger id="type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="textbook">Textbook</SelectItem>
                              <SelectItem value="notes">Notes</SelectItem>
                              <SelectItem value="practice_problems">Practice Problems</SelectItem>
                              <SelectItem value="study_guide">Study Guide</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="course">Course/Subject</Label>
                          <Input
                            id="course"
                            placeholder="e.g., Calculus I, CS101"
                            value={materialCourse}
                            onChange={(e) => setMaterialCourse(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          placeholder="Describe this material"
                          value={materialDescription}
                          onChange={(e) => setMaterialDescription(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setActiveTab("upload")
                      }}
                    >
                      Back to Scanning
                    </Button>
                    <Button onClick={handleSaveMaterial} disabled={isSaving}>
                      {isSaving ? "Saving..." : "Save as Material"}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
