"use client"

import { DocumentEditor } from "@/components/document-editor"

export default function Home() {
  return (
    <div className="min-h-screen bg-[#262624]">
      <div className="container mx-auto py-8">
        <DocumentEditor />
      </div>
    </div>
  )
}
