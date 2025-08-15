  "use client"

  import type React from "react"

  import { useEditor, EditorContent } from "@tiptap/react"
  import StarterKit from "@tiptap/starter-kit"
  import TextAlign from "@tiptap/extension-text-align"
  import { Card } from "@/components/ui/card"
  import { Button } from "@/components/ui/button"
  import { Separator } from "@/components/ui/separator"
  import {
    Bold,
    Italic,
    Underline,
    AlignLeft,
    AlignCenter,
    AlignRight,
    FileText,
    Ruler,
    HeadingIcon as Header,
    Scissors,
    Split,
    Settings,
  } from "lucide-react"
  import { useState, useRef, useEffect, useCallback } from "react"
  import { PageBreak } from "./page-break-extension"
  import { HeaderFooterEditor, type HeaderFooterConfig, renderHeaderFooterContent } from "./header-footer-system"
  import { PageNavigation, PageOverview } from "./page-navigation"
  import { PrintExport } from "./print-export"

  type EditorMode = "text" | "page" | "headers" | "rulers"

  function PageLayout({
    children,
    pageNumber,
    totalPages,
    headerFooterConfig,
    showHeaders = false,
    zoom = 1,
    pageRef,
  }: {
    children: React.ReactNode
    pageNumber: number
    totalPages: number
    headerFooterConfig: HeaderFooterConfig
    showHeaders?: boolean
    zoom?: number
    pageRef?: (el: HTMLDivElement | null) => void
  }) {
    const showHeaderOnThisPage =
      headerFooterConfig.header.enabled && (headerFooterConfig.header.showOnFirstPage || pageNumber > 1)

    const showFooterOnThisPage =
      headerFooterConfig.footer.enabled && (headerFooterConfig.footer.showOnFirstPage || pageNumber > 1)

    return (
      <div className="page-container mx-auto mb-8 shadow-lg" ref={pageRef} data-page={pageNumber}>
        {/* A4 page with proper dimensions */}
        <div
          className="page bg-white border border-gray-300 relative transition-transform duration-200"
          style={{
            width: "210mm",
            height: "297mm",
            maxWidth: `${794 * zoom}px`, // A4 width in pixels at 96 DPI with zoom
            maxHeight: `${1123 * zoom}px`, // A4 height in pixels at 96 DPI with zoom
            transform: `scale(${zoom})`,
            transformOrigin: "top center",
          }}
        >
          {showHeaders && showHeaderOnThisPage && (
            <div className="absolute top-0 left-0 right-0 h-16 border-b border-gray-200 bg-gray-50/50 flex items-center px-8">
              <div className="flex-1 text-left text-sm text-gray-600">
                {renderHeaderFooterContent(
                  headerFooterConfig.header.left,
                  pageNumber,
                  totalPages,
                  "Olga Tellis v. Bombay Municipal Corporation (1985)",
                )}
              </div>
              <div className="flex-1 text-center text-sm text-gray-600">
                {renderHeaderFooterContent(
                  headerFooterConfig.header.center,
                  pageNumber,
                  totalPages,
                  "Olga Tellis v. Bombay Municipal Corporation (1985)",
                )}
              </div>
              <div className="flex-1 text-right text-sm text-gray-600">
                {renderHeaderFooterContent(
                  headerFooterConfig.header.right,
                  pageNumber,
                  totalPages,
                  "Olga Tellis v. Bombay Municipal Corporation (1985)",
                )}
              </div>
            </div>
          )}

          {showHeaders && showFooterOnThisPage && (
            <div className="absolute bottom-0 left-0 right-0 h-16 border-t border-gray-200 bg-gray-50/50 flex items-center px-8">
              <div className="flex-1 text-left text-sm text-gray-600">
                {renderHeaderFooterContent(
                  headerFooterConfig.footer.left,
                  pageNumber,
                  totalPages,
                  "Olga Tellis v. Bombay Municipal Corporation (1985)",
                )}
              </div>
              <div className="flex-1 text-center text-sm text-gray-600">
                {renderHeaderFooterContent(
                  headerFooterConfig.footer.center,
                  pageNumber,
                  totalPages,
                  "Olga Tellis v. Bombay Municipal Corporation (1985)",
                )}
              </div>
              <div className="flex-1 text-right text-sm text-gray-600">
                {renderHeaderFooterContent(
                  headerFooterConfig.footer.right,
                  pageNumber,
                  totalPages,
                  "Olga Tellis v. Bombay Municipal Corporation (1985)",
                )}
              </div>
            </div>
          )}

          {/* Content area with proper margins */}
          <div
            className={`page-content p-16 ${showHeaders && (showHeaderOnThisPage || showFooterOnThisPage)
              ? `${showHeaderOnThisPage ? "pt-24" : ""} ${showFooterOnThisPage ? "pb-24" : ""}`
              : ""
              }`}
            style={{
              minHeight:
                showHeaders && (showHeaderOnThisPage || showFooterOnThisPage)
                  ? `calc(1123px - ${showHeaderOnThisPage ? "64px" : "0px"} - ${showFooterOnThisPage ? "64px" : "0px"})`
                  : "1123px",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    )
  }

  export function DocumentEditor() {
    const [mode, setMode] = useState<EditorMode>("text")
    const [showHeaderFooterEditor, setShowHeaderFooterEditor] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)
    const [zoom, setZoom] = useState(1)
    const [showPageOverview, setShowPageOverview] = useState(false)
    const [totalPages, setTotalPages] = useState(1) // Add state for total pages
    const [characterCount, setCharacterCount] = useState(0) // Add state for character count
    const documentContainerRef = useRef<HTMLDivElement>(null)
    const pageRefs = useRef<(HTMLDivElement | null)[]>([])

    const [headerFooterConfig, setHeaderFooterConfig] = useState<HeaderFooterConfig>({
      header: {
        enabled: true,
        left: "{title}",
        center: "",
        right: "{date}",
        showOnFirstPage: false,
      },
      footer: {
        enabled: true,
        left: "",
        center: "Page {page} of {totalPages}",
        right: "",
        showOnFirstPage: true,
      },
    })

    const editor = useEditor({
      immediatelyRender: false,
      extensions: [
        StarterKit,
        TextAlign.configure({
          types: ["heading", "paragraph"],
          alignments: ["left", "center", "right", "justify"],
          defaultAlignment: "left",
        }),
        PageBreak,
      ],
      content: `
        <h1>Olga Tellis v. Bombay Municipal Corporation (1985)</h1>

        <p><strong>Do Androids Dream of Electric Sheep?</strong> is a 1968 dystopian science fiction novel by American writer Philip K. Dick. Set in a post-apocalyptic San Francisco, the story unfolds after a devastating global war.</p>

        <ol>
          <li><strong>Androids and Humans:</strong> The novel explores the uneasy coexistence of humans and androids. Androids, manufactured on Mars, rebel kill their owners, and escape to Earth, where they hope to remain undetected.</li>
          <li><strong>Empathy and Identity:</strong> To distinguish androids from humans, the Voigt-Kampff Test measures emotional responses. Androids lack empathy, making them vulnerable to detection. <em>Criminal (2005)</em></li>
        </ol>

        <div data-type="page-break"></div>

        <p><strong>Do Androids Dream of Electric Sheep?</strong> is a 1968 dystopian science fiction novel by American writer Philip K. Dick. Set in a post-apocalyptic San Francisco, the story unfolds after a devastating global war.</p>

        <ol>
          <li><strong>Androids and Humans:</strong> The novel explores the uneasy coexistence of humans and androids. Androids, manufactured on Mars, rebel kill their owners, and escape to Earth, where they hope to remain undetected.</li>
          <li><strong>Empathy and Identity:</strong> To distinguish androids from humans, the Voigt-Kampff Test measures emotional responses. Androids lack empathy, making them vulnerable to detection. <em>Criminal (2005)</em></li>
        </ol>

        <div data-type="page-break"></div>

        <p><strong>Do Androids Dream of Electric Sheep?</strong> is a 1968 dystopian science fiction novel by American writer Philip K. Dick. Set in a post-apocalyptic San Francisco, the story unfolds after a devastating global war.</p>

        <ol>
          <li><strong>Androids and Humans:</strong> The novel explores the uneasy coexistence of humans and androids. Androids, manufactured on Mars, rebel kill their owners, and escape to Earth, where they hope to remain undetected.</li>
          <li><strong>Empathy and Identity:</strong> To distinguish androids from humans, the Voigt-Kampff Test measures emotional responses. Androids lack empathy, making them vulnerable to detection. <em>Criminal (2005)</em></li>
        </ol>
      `,
      editorProps: {
        attributes: {
          class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none w-full",
        },
      },
    })

    const calculatePagesFromContent = useCallback((content: string) => {
      let pages = content.split(/(<div[^>]*data-type="page-break"[^>]*><\/div>)/i)

      pages = pages.filter((page) => {
        const isPageBreak = page.includes('data-type="page-break"')
        const hasContent = page.trim().length > 0 && !isPageBreak
        return hasContent
      })

      if (pages.length === 0) {
        pages = [content]
      }

      return Math.max(1, pages.length)
    }, [])

    const updatePageContent = useCallback(() => {
      if (editor) {
        const content = editor.getHTML()
        const newTotalPages = calculatePagesFromContent(content)
        const newCharacterCount = editor.getText().length

        console.log("[v0] Content HTML:", content)
        console.log("[v0] Total pages calculated:", newTotalPages)

        // Update state
        setTotalPages(newTotalPages)
        setCharacterCount(newCharacterCount)

        // Adjust current page if it's now out of bounds
        setCurrentPage(prev => Math.min(prev, newTotalPages))
      }
    }, [editor, calculatePagesFromContent])

    useEffect(() => {
      if (editor) {
        updatePageContent()

        // Listen for content changes
        const handleUpdate = () => {
          updatePageContent()
        }

        editor.on('update', handleUpdate)

        return () => {
          editor.off('update', handleUpdate)
        }
      }
    }, [editor, updatePageContent])

    const scrollToPage = (pageNumber: number) => {
      const pageRef = pageRefs.current[pageNumber - 1]
      if (pageRef && documentContainerRef.current) {
        pageRef.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    }

    if (!editor) {
      return null
    }

    const renderEditor = () => {
      if (mode === "text") {
        return (
          <Card className="flex-1 min-h-[800px] p-8">
            <EditorContent editor={editor} className="w-full h-full" />
          </Card>
        )
      }

      const content = editor.getHTML()
      console.log("[v0] Raw content:", content)

      // Split by page breaks - handle various possible formats
      let pages = content.split(/(<div[^>]*data-type="page-break"[^>]*><\/div>)/i)

      // Remove the page break elements themselves and filter out empty strings
      pages = pages.filter((page) => {
        const isPageBreak = page.includes('data-type="page-break"')
        const hasContent = page.trim().length > 0 && !isPageBreak
        return hasContent
      })

      // If no pages found (no page breaks), treat entire content as one page
      if (pages.length === 0) {
        pages = [content]
      }

      pageRefs.current = new Array(totalPages).fill(null)

      return (
        <div ref={documentContainerRef} className="flex-1 bg-gray-100 p-8 overflow-y-auto max-h-[800px] scroll-smooth">
          {pages.map((pageContent, index) => (
            <PageLayout
              key={index}
              pageNumber={index + 1}
              totalPages={totalPages}
              headerFooterConfig={headerFooterConfig}
              showHeaders={mode === "headers"}
              zoom={zoom}
              pageRef={(el) => (pageRefs.current[index] = el)}
            >
              <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: pageContent }} />
            </PageLayout>
          ))}
        </div>
      )
    }

    return (
      <div className="w-full max-w-7xl mx-auto">
        {/* Toolbar */}
        <Card className="mb-4 p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1">
              <Button variant={mode === "text" ? "default" : "outline"} size="sm" onClick={() => setMode("text")} className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white">
                <FileText className="w-4 h-4 mr-1" />
                Text
              </Button>
              <Button variant={mode === "page" ? "default" : "outline"} size="sm" onClick={() => setMode("page")} className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white">
                <Scissors className="w-4 h-4 mr-1" />
                Page
              </Button>
              <Button variant={mode === "headers" ? "default" : "outline"} size="sm" onClick={() => setMode("headers")} className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white">
                <Header className="w-4 h-4 mr-1" />
                Header & Footer
              </Button>
              <Button variant={mode === "rulers" ? "default" : "outline"} size="sm" onClick={() => setMode("rulers")} className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white">
                <Ruler className="w-4 h-4 mr-1" />
                Rulers
              </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                className={`hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white ${editor?.isActive("bold") ? "bg-accent" : ""}`}
              >
                <Bold className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                className={`hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white ${editor?.isActive("italic") ? "bg-accent" : ""}`}
              >
                <Italic className="w-4 h-4" />
              </Button>
              <Button variant="outline" className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white" size="sm" onClick={() => editor?.chain().focus().toggleUnderline().run()}>
                <Underline className="w-4 h-4" />
              </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => editor?.chain().focus().setTextAlign("left").run()}
                className={`hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white ${editor?.isActive({ textAlign: "left" }) ? "bg-accent" : ""}`}
              >
                <AlignLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => editor?.chain().focus().setTextAlign("center").run()}
                className={`hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white ${editor?.isActive({ textAlign: "center" }) ? "bg-accent" : ""}`}
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => editor?.chain().focus().setTextAlign("right").run()}
                className={`hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white ${editor?.isActive({ textAlign: "right" }) ? "bg-accent" : ""}`}
              >
                <AlignRight className="w-4 h-4" />
              </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => editor?.chain().focus().setPageBreak().run()}
                title="Insert Page Break (Ctrl+Enter)"
                className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white"
              >
                <Split className="w-4 h-4 mr-1" />
                Page Break
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHeaderFooterEditor(true)}
                title="Configure Headers & Footers"
                className="hover:bg-[#262624] hover:text-white hover:border hover:border-[#262624] border border-white"
              >
                <Settings className="w-4 h-4 mr-1" />
                H&F Settings
              </Button>
            </div>

            <div className="flex items-center gap-1">
              <PrintExport
                content={editor?.getHTML() || ""}
                headerFooterConfig={headerFooterConfig}
                documentTitle="Olga Tellis v. Bombay Municipal Corporation (1985)"
              />
            </div>
          </div>

          {mode === "rulers" && (
            <div className="mb-4">
              <div className="h-6 bg-muted rounded border-b border-border relative">
                {Array.from({ length: 21 }, (_, i) => (
                  <div
                    key={i}
                    className="absolute top-0 w-px bg-border"
                    style={{ left: `${i * 5}%`, height: i % 5 === 0 ? "100%" : "50%" }}
                  />
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Page Navigation - shown when in page or headers mode */}
        {(mode === "page" || mode === "headers") && (
          <div className="mb-4 flex items-center justify-between">
            <PageNavigation
              currentPage={currentPage}
              totalPages={totalPages}
              zoom={zoom}
              onPageChange={setCurrentPage}
              onZoomChange={setZoom}
              onScrollToPage={scrollToPage}
            />

            <div className="relative">
              <PageOverview
                currentPage={currentPage}
                totalPages={totalPages}
                onPageSelect={scrollToPage}
                isOpen={showPageOverview}
                onToggle={() => setShowPageOverview(!showPageOverview)}
              />
            </div>
          </div>
        )}

        {/* Editor Container */}
        <div className="flex gap-4">
          {/* Main Editor */}
          {renderEditor()}

          {/* Page Thumbnails - shown when in page or headers mode */}
          {(mode === "page" || mode === "headers") && (
            <div className="w-48 space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">Pages</h3>
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1
                const isCurrentPage = pageNumber === currentPage
                const showHeaderOnThisPage =
                  headerFooterConfig.header.enabled && (headerFooterConfig.header.showOnFirstPage || pageNumber > 1)
                const showFooterOnThisPage =
                  headerFooterConfig.footer.enabled && (headerFooterConfig.footer.showOnFirstPage || pageNumber > 1)

                return (
                  <Card
                    key={pageNumber}
                    className={`p-2 cursor-pointer transition-colors ${isCurrentPage ? "bg-blue-50 border-blue-300" : "hover:bg-accent/50"
                      }`}
                    onClick={() => scrollToPage(pageNumber)}
                  >
                    <div className="aspect-[210/297] bg-white border border-border rounded-sm relative overflow-hidden shadow-sm">
                      {mode === "headers" && showHeaderOnThisPage && (
                        <div className="absolute top-1 left-1 right-1 h-3 bg-gray-100 border-b border-gray-200 rounded-t-sm flex items-center justify-center">
                          <div className="text-[6px] text-gray-600">
                            {renderHeaderFooterContent(
                              headerFooterConfig.header.center || "Header",
                              pageNumber,
                              totalPages,
                              "Olga Tellis v. Bombay Municipal Corporation (1985)",
                            )}
                          </div>
                        </div>
                      )}

                      {mode === "headers" && showFooterOnThisPage && (
                        <div className="absolute bottom-1 left-1 right-1 h-3 bg-gray-100 border-t border-gray-200 rounded-b-sm flex items-center justify-center">
                          <div className="text-[6px] text-gray-600">
                            {renderHeaderFooterContent(
                              headerFooterConfig.footer.center || `Page ${pageNumber}`,
                              pageNumber,
                              totalPages,
                              "Olga Tellis v. Bombay Municipal Corporation (1985)",
                            )}
                          </div>
                        </div>
                      )}

                      <div
                        className={`p-2 ${mode === "headers" && (showHeaderOnThisPage || showFooterOnThisPage) ? "mt-4 mb-4" : ""}`}
                      >
                        <div className="space-y-1">
                          <div className="h-1 bg-gray-800 rounded w-3/4 mb-2" />
                          {Array.from({ length: 12 }, (_, i) => (
                            <div
                              key={i}
                              className="h-0.5 bg-gray-400 rounded"
                              style={{ width: `${Math.random() * 30 + 70}%` }}
                            />
                          ))}
                        </div>
                      </div>

                      {isCurrentPage && (
                        <div className="absolute inset-0 border-2 border-blue-500 rounded-sm bg-blue-500/10" />
                      )}
                    </div>
                    <div
                      className={`text-xs text-center mt-1 ${isCurrentPage ? "text-blue-600 font-medium" : "text-muted-foreground"}`}
                    >
                      Page {pageNumber}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>

        {/* Status Bar */}
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <div>{characterCount} characters</div>
          <div className="flex items-center gap-4">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <span>Ask Vettam</span>
          </div>
        </div>

        {/* Header Footer Editor Modal */}
        <HeaderFooterEditor
          config={headerFooterConfig}
          onConfigChange={setHeaderFooterConfig}
          isOpen={showHeaderFooterEditor}
          onClose={() => setShowHeaderFooterEditor(false)}
        />
      </div>
    )
  }