"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { BookOpen, Download, LogOut, Search, Settings, User } from "lucide-react"
import { logoutUser } from "@/lib/actions/user-actions"

export default function DashboardHeader() {
  const pathname = usePathname()

  const handleLogout = async () => {
    await logoutUser()
    window.location.href = "/"
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/dashboard" className="flex items-center gap-2">
          <BookOpen className="h-6 w-6" />
          <span className="font-bold">ShareMet</span>
        </Link>
        <nav className="ml-6 hidden md:flex gap-6">
          <Link
            href="/dashboard"
            className={`text-sm font-medium ${pathname === "/dashboard" ? "text-foreground" : "text-muted-foreground"} transition-colors hover:text-foreground`}
          >
            Dashboard
          </Link>
          <Link
            href="/materials"
            className={`text-sm font-medium ${pathname.startsWith("/materials") ? "text-foreground" : "text-muted-foreground"} transition-colors hover:text-foreground`}
          >
            Materials
          </Link>
          <Link
            href="/requests"
            className={`text-sm font-medium ${pathname.startsWith("/requests") ? "text-foreground" : "text-muted-foreground"} transition-colors hover:text-foreground`}
          >
            Requests
          </Link>
          <Link
            href="/scans"
            className={`text-sm font-medium ${pathname.startsWith("/scans") ? "text-foreground" : "text-muted-foreground"} transition-colors hover:text-foreground`}
          >
            Scans
          </Link>
          <Link
            href="/web-search"
            className={`text-sm font-medium ${pathname.startsWith("/web-search") ? "text-foreground" : "text-muted-foreground"} transition-colors hover:text-foreground`}
          >
            Web Search
          </Link>
        </nav>
        <div className="flex items-center ml-auto gap-4">
          <Link href="/search">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <User className="h-5 w-5" />
                <span className="sr-only">User menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/download">
                  <Download className="mr-2 h-4 w-4" />
                  Download App
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
