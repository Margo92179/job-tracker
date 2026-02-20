import { ClerkProvider } from "@clerk/nextjs"
import "./globals.css"

export const metadata = {
  title: "Job Tracker",
  description: "Track your job applications",
}

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
