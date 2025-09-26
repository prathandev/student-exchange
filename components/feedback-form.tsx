"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { Star } from "lucide-react"
import { submitFeedback } from "@/lib/actions/material-actions"

interface FeedbackFormProps {
  materialId: string
  onSuccess?: () => void
}

export default function FeedbackForm({ materialId, onSuccess }: FeedbackFormProps) {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a rating before submitting.",
        variant: "destructive",
      })
      return
    }

    if (!comment.trim()) {
      toast({
        title: "Comment required",
        description: "Please provide a comment with your feedback.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      await submitFeedback(materialId, rating, comment)
      toast({
        title: "Feedback submitted!",
        description: "Thank you for your feedback.",
      })
      setRating(0)
      setComment("")
      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      console.error("Failed to submit feedback:", error)
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Your Rating</label>
        <div className="flex justify-center">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-8 w-8 cursor-pointer transition-colors ${
                (hoveredRating > 0 ? i < hoveredRating : i < rating)
                  ? "text-yellow-500 fill-yellow-500"
                  : "text-muted-foreground"
              }`}
              onClick={() => setRating(i + 1)}
              onMouseEnter={() => setHoveredRating(i + 1)}
              onMouseLeave={() => setHoveredRating(0)}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="comment" className="text-sm font-medium">
          Your Comment
        </label>
        <Textarea
          id="comment"
          placeholder="Share your experience with this material..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
        />
      </div>

      <Button className="w-full" onClick={handleSubmit} disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit Feedback"}
      </Button>
    </div>
  )
}
