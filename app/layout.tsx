import type React from "react"
import "@/styles/globals.css"
import { Inter } from "next/font/google"
import type { Metadata } from "next"
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from "@/components/theme-provider"
import { StorageProvider } from "@/lib/storage-context"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ShareMet - Student Resource Exchange Platform",
  description: "Exchange study materials, textbooks, notes, and other educational resources with fellow students.",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <StorageProvider>
            {children}
            <Toaster />
          </StorageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
