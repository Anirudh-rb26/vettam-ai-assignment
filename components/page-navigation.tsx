"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw, ChevronUp, ChevronDown, Navigation } from "lucide-react"

interface PageNavigationProps {
  currentPage: number
  totalPages: number
  zoom: number
  onPageChange: (page: number) => void
  onZoomChange: (zoom: number) => void
  onScrollToPage: (page: number) => void
}

export function PageNavigation({
  currentPage,
  totalPages,
  zoom,
  onPageChange,
  onZoomChange,
  onScrollToPage,
}: PageNavigationProps) {
  const [pageInput, setPageInput] = useState(currentPage.toString())

  useEffect(() => {
    setPageInput(currentPage.toString())
  }, [currentPage])

  const handlePageInputChange = (value: string) => {
    setPageInput(value)
  }

  const handlePageInputSubmit = () => {
    const pageNum = Number.parseInt(pageInput, 10)
    if (pageNum >= 1 && pageNum <= totalPages) {
      onScrollToPage(pageNum)
    } else {
      setPageInput(currentPage.toString())
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handlePageInputSubmit()
    }
  }

  const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3]
  const currentZoomIndex = zoomLevels.findIndex((level) => Math.abs(level - zoom) < 0.01)

  const handleZoomIn = () => {
    const nextIndex = Math.min(currentZoomIndex + 1, zoomLevels.length - 1)
    onZoomChange(zoomLevels[nextIndex])
  }

  const handleZoomOut = () => {
    const prevIndex = Math.max(currentZoomIndex - 1, 0)
    onZoomChange(zoomLevels[prevIndex])
  }

  const handleResetZoom = () => {
    onZoomChange(1)
  }

  return (
    <Card className="p-3 bg-background/95 backdrop-blur-sm border shadow-lg">
      <div className="flex items-center gap-2">
        {/* Page Navigation */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onScrollToPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-1 px-2">
            <Input
              value={pageInput}
              onChange={(e) => handlePageInputChange(e.target.value)}
              onBlur={handlePageInputSubmit}
              onKeyPress={handleKeyPress}
              className="w-12 h-8 text-center text-sm"
              type="number"
              min="1"
              max={totalPages}
            />
            <span className="text-sm text-muted-foreground">of {totalPages}</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onScrollToPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage >= totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Zoom Controls */}
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={handleZoomOut} disabled={currentZoomIndex <= 0}>
            <ZoomOut className="w-4 h-4" />
          </Button>

          <div className="px-2 text-sm font-medium min-w-[60px] text-center">{Math.round(zoom * 100)}%</div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomIn}
            disabled={currentZoomIndex >= zoomLevels.length - 1}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>

          <Button variant="outline" size="sm" onClick={handleResetZoom} title="Reset Zoom">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6" />

        {/* Quick Navigation */}
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onScrollToPage(1)}
            disabled={currentPage === 1}
            title="Go to first page"
          >
            <ChevronUp className="w-4 h-4" />
            First
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onScrollToPage(totalPages)}
            disabled={currentPage === totalPages}
            title="Go to last page"
          >
            <ChevronDown className="w-4 h-4" />
            Last
          </Button>
        </div>
      </div>
    </Card>
  )
}

interface PageOverviewProps {
  currentPage: number
  totalPages: number
  onPageSelect: (page: number) => void
  isOpen: boolean
  onToggle: () => void
}

export function PageOverview({ currentPage, totalPages, onPageSelect, isOpen, onToggle }: PageOverviewProps) {
  if (!isOpen) {
    return (
      <Button variant="outline" size="sm" onClick={onToggle} title="Show page overview">
        <Navigation className="w-4 h-4" />
      </Button>
    )
  }

  return (
    <Card className="absolute right-0 top-12 w-64 max-h-96 overflow-y-auto z-50 p-4 bg-background border shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium">Page Overview</h3>
        <Button variant="ghost" size="sm" onClick={onToggle}>
          ×
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: totalPages }, (_, index) => {
          const pageNum = index + 1
          const isCurrentPage = pageNum === currentPage

          return (
            <button
              key={pageNum}
              onClick={() => onPageSelect(pageNum)}
              className={`
                aspect-[210/297] border rounded-sm relative overflow-hidden transition-all
                ${isCurrentPage ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white hover:border-gray-400"}
              `}
            >
              <div className="p-1">
                <div className="space-y-0.5">
                  <div className="h-0.5 bg-gray-400 rounded w-3/4" />
                  {Array.from({ length: 6 }, (_, i) => (
                    <div
                      key={i}
                      className="h-0.5 bg-gray-300 rounded"
                      style={{ width: `${Math.random() * 30 + 60}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-black/80 text-white text-[8px] text-center py-0.5">
                {pageNum}
              </div>
            </button>
          )
        })}
      </div>
    </Card>
  )
}
