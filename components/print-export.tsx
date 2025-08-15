
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Download, Printer, FileText, File } from "lucide-react"
import type { HeaderFooterConfig } from "./header-footer-system"

interface PrintExportProps {
  content: string
  headerFooterConfig: HeaderFooterConfig
  documentTitle?: string
  author?: string
}

export function PrintExport({
  content,
  headerFooterConfig,
  documentTitle = "Document",
  author = "Author"
}: PrintExportProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [open, setOpen] = useState(false)

  const pages = content
    .split(/(<div[^>]*data-type="page-break"[^>]*><\/div>)/i)
    .filter((page) => {
      const isPageBreak = page.includes('data-type="page-break"')
      const hasContent = page.trim().length > 0 && !isPageBreak
      return hasContent
    })

  // Helper function to render variables for CSS content (for @page rules)
  const renderForCSS = (template: string, totalPages: number): string => {
    if (!template) return '""'

    // For CSS, we need to handle page numbers specially using counter(page)
    // and escape quotes properly
    const rendered = template
      .replace(/{page}/g, '" counter(page) "')
      .replace(/{totalPages}/g, totalPages.toString())
      .replace(/{title}/g, documentTitle)
      .replace(/{author}/g, author)
      .replace(/{date}/g, new Date().toLocaleDateString())

    return `"${rendered}"`
  }

  // Helper function to render variables for HTML content
  const renderForHTML = (template: string, pageNumber: number, totalPages: number): string => {
    if (!template) return ""

    return template
      .replace(/{page}/g, pageNumber.toString())
      .replace(/{totalPages}/g, totalPages.toString())
      .replace(/{title}/g, documentTitle)
      .replace(/{author}/g, author)
      .replace(/{date}/g, new Date().toLocaleDateString())
  }

  const handlePrint = () => {
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    // Calculate total pages for header/footer variables only
    // Don't split content - let browser handle page breaks naturally
    const pageBreakCount = (content.match(/<div[^>]*data-type="page-break"[^>]*><\/div>/gi) || []).length
    const totalPages = pageBreakCount + 1

    // Build CSS for headers and footers
    let headerFooterCSS = ""

    if (headerFooterConfig.header.enabled) {
      if (headerFooterConfig.header.left) {
        headerFooterCSS += `@top-left { content: ${renderForCSS(headerFooterConfig.header.left, totalPages)}; font-size: 10pt; }\n`
      }
      if (headerFooterConfig.header.center) {
        headerFooterCSS += `@top-center { content: ${renderForCSS(headerFooterConfig.header.center, totalPages)}; font-size: 10pt; }\n`
      }
      if (headerFooterConfig.header.right) {
        headerFooterCSS += `@top-right { content: ${renderForCSS(headerFooterConfig.header.right, totalPages)}; font-size: 10pt; }\n`
      }
    }

    if (headerFooterConfig.footer.enabled) {
      if (headerFooterConfig.footer.left) {
        headerFooterCSS += `@bottom-left { content: ${renderForCSS(headerFooterConfig.footer.left, totalPages)}; font-size: 10pt; }\n`
      }
      if (headerFooterConfig.footer.center) {
        headerFooterCSS += `@bottom-center { content: ${renderForCSS(headerFooterConfig.footer.center, totalPages)}; font-size: 10pt; }\n`
      }
      if (headerFooterConfig.footer.right) {
        headerFooterCSS += `@bottom-right { content: ${renderForCSS(headerFooterConfig.footer.right, totalPages)}; font-size: 10pt; }\n`
      }
    }

    // Create content without artificial page splitting
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${documentTitle}</title>
          <style>
            @page {
              size: A4;
              margin: 20mm;
              ${headerFooterCSS}
            }
            
            body {
              font-family: 'Times New Roman', serif;
              font-size: 12pt;
              line-height: 1.6;
              color: #000;
              margin: 0;
              padding: 0;
              counter-reset: page;
            }
            
            h1, h2, h3, h4, h5, h6 {
              color: #000;
              margin-top: 1em;
              margin-bottom: 0.5em;
            }
            
            h1 { font-size: 18pt; font-weight: bold; }
            h2 { font-size: 16pt; font-weight: bold; }
            h3 { font-size: 14pt; font-weight: bold; }
            
            p {
              margin-bottom: 1em;
              text-align: justify;
            }
            
            ol, ul {
              margin-bottom: 1em;
              padding-left: 1.5em;
            }
            
            li {
              margin-bottom: 0.5em;
            }
            
            strong {
              font-weight: bold;
            }
            
            em {
              font-style: italic;
            }
            
            /* Convert page break divs to actual page breaks */
            div[data-type="page-break"] {
              page-break-before: always;
              height: 0;
              margin: 0;
              padding: 0;
              border: none;
              display: block;
            }
            
            /* Remove any TipTap specific classes */
            .ProseMirror {
              outline: none;
            }
          </style>
        </head>
        <body>
          ${content}
        </body>
      </html>
    `

    printWindow.document.write(printContent)
    printWindow.document.close()

    printWindow.onload = () => {
      printWindow.print()
      printWindow.close()
    }

    setOpen(false)
  }

  const handleExport = async (format: string) => {
    setIsExporting(true)

    try {
      // Calculate total pages for variables only
      const pageBreakCount = (content.match(/<div[^>]*data-type="page-break"[^>]*><\/div>/gi) || []).length
      const totalPages = pageBreakCount + 1

      if (format === "pdf") {
        handlePrint()
        return
      } else if (format === "html") {
        const htmlContent = `
          <!DOCTYPE html>
          <html>
            <head>
              <title>${documentTitle}</title>
              <meta charset="utf-8">
              <style>
                body {
                  font-family: 'Times New Roman', serif;
                  font-size: 12pt;
                  line-height: 1.6;
                  max-width: 210mm;
                  margin: 0 auto;
                  padding: 20mm;
                }
                .page {
                  min-height: 297mm;
                  border-bottom: 2px solid #ccc;
                  margin-bottom: 20mm;
                  padding-bottom: 20mm;
                  position: relative;
                }
                .page:not(:last-child) {
                  page-break-after: always;
                }
                .page:last-child {
                  border-bottom: none;
                  margin-bottom: 0;
                }
                .page-header {
                  position: absolute;
                  top: -15mm;
                  left: 0;
                  right: 0;
                  height: 10mm;
                  display: grid;
                  grid-template-columns: 1fr 1fr 1fr;
                  align-items: center;
                  font-size: 10pt;
                  color: #666;
                  border-bottom: 1px solid #ccc;
                  padding-bottom: 2mm;
                }
                .page-footer {
                  position: absolute;
                  bottom: -15mm;
                  left: 0;
                  right: 0;
                  height: 10mm;
                  display: grid;
                  grid-template-columns: 1fr 1fr 1fr;
                  align-items: center;
                  font-size: 10pt;
                  color: #666;
                  border-top: 1px solid #ccc;
                  padding-top: 2mm;
                }
                .header-left, .footer-left { text-align: left; }
                .header-center, .footer-center { text-align: center; }
                .header-right, .footer-right { text-align: right; }
                h1, h2, h3, h4, h5, h6 {
                  color: #000;
                  margin-top: 1em;
                  margin-bottom: 0.5em;
                }
                p { margin-bottom: 1em; }
                ol, ul { margin-bottom: 1em; padding-left: 1.5em; }
                li { margin-bottom: 0.5em; }
                .page-break { display: none; }
              </style>
            </head>
            <body>
              ${pages
            .map(
              (pageContent, index) => {
                const pageNumber = index + 1
                const showHeader = headerFooterConfig.header.enabled &&
                  (headerFooterConfig.header.showOnFirstPage || pageNumber > 1)
                const showFooter = headerFooterConfig.footer.enabled &&
                  (headerFooterConfig.footer.showOnFirstPage || pageNumber > 1)

                return `
                      <div class="page">
                        ${showHeader ? `
                          <div class="page-header">
                            <div class="header-left">${renderForHTML(headerFooterConfig.header.left, pageNumber, totalPages)}</div>
                            <div class="header-center">${renderForHTML(headerFooterConfig.header.center, pageNumber, totalPages)}</div>
                            <div class="header-right">${renderForHTML(headerFooterConfig.header.right, pageNumber, totalPages)}</div>
                          </div>
                        ` : ''}
                        ${showFooter ? `
                          <div class="page-footer">
                            <div class="footer-left">${renderForHTML(headerFooterConfig.footer.left, pageNumber, totalPages)}</div>
                            <div class="footer-center">${renderForHTML(headerFooterConfig.footer.center, pageNumber, totalPages)}</div>
                            <div class="footer-right">${renderForHTML(headerFooterConfig.footer.right, pageNumber, totalPages)}</div>
                          </div>
                        ` : ''}
                        <div class="page-content">
                          ${pageContent}
                        </div>
                      </div>
                    `
              },
            )
            .join("")}
            </body>
          </html>
        `

        const blob = new Blob([htmlContent], { type: "text/html" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${documentTitle}.html`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      } else if (format === "txt") {
        let textContent = ""

        pages.forEach((pageContent, index) => {
          const pageNumber = index + 1

          // Add headers if enabled
          if (headerFooterConfig.header.enabled &&
            (headerFooterConfig.header.showOnFirstPage || pageNumber > 1)) {
            const headerLeft = renderForHTML(headerFooterConfig.header.left, pageNumber, totalPages)
            const headerCenter = renderForHTML(headerFooterConfig.header.center, pageNumber, totalPages)
            const headerRight = renderForHTML(headerFooterConfig.header.right, pageNumber, totalPages)

            if (headerLeft || headerCenter || headerRight) {
              textContent += `${headerLeft}${headerLeft && headerCenter ? ' | ' : ''}${headerCenter}${(headerLeft || headerCenter) && headerRight ? ' | ' : ''}${headerRight}\n`
              textContent += "=".repeat(80) + "\n\n"
            }
          }

          // Add page content
          const cleanContent = pageContent
            .replace(/<[^>]*>/g, "")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .trim()

          textContent += cleanContent + "\n\n"

          // Add footers if enabled
          if (headerFooterConfig.footer.enabled &&
            (headerFooterConfig.footer.showOnFirstPage || pageNumber > 1)) {
            const footerLeft = renderForHTML(headerFooterConfig.footer.left, pageNumber, totalPages)
            const footerCenter = renderForHTML(headerFooterConfig.footer.center, pageNumber, totalPages)
            const footerRight = renderForHTML(headerFooterConfig.footer.right, pageNumber, totalPages)

            if (footerLeft || footerCenter || footerRight) {
              textContent += "=".repeat(80) + "\n"
              textContent += `${footerLeft}${footerLeft && footerCenter ? ' | ' : ''}${footerCenter}${(footerLeft || footerCenter) && footerRight ? ' | ' : ''}${footerRight}\n`
            }
          }

          if (index < pages.length - 1) {
            textContent += "\n" + "-".repeat(80) + "\n"
            textContent += `PAGE ${pageNumber + 1}\n`
            textContent += "-".repeat(80) + "\n\n"
          }
        })

        const blob = new Blob([textContent], { type: "text/plain" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${documentTitle}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }

      setOpen(false)
    } catch (error) {
      console.error("Export failed:", error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="default" size="sm" className="hover:bg-white hover:text-black hover:border hover:border-[#262624]">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 border shadow-[#262624]">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-3">Export Options</h4>
            <div className="space-y-2">
              <Button onClick={handlePrint} variant="ghost" className="w-full justify-start hover:bg-[#262624] hover:text-white" disabled={isExporting}>
                <Printer className="w-4 h-4 mr-2" />
                Print Document
              </Button>

              <Separator />

              <Button
                onClick={() => handleExport("pdf")}
                variant="ghost"
                className="w-full justify-start hover:bg-[#262624] hover:text-white"
                disabled={isExporting}
              >
                <FileText className="w-4 h-4 mr-2" />
                Export as PDF
              </Button>

              <Button
                onClick={() => handleExport("html")}
                variant="ghost"
                className="w-full justify-start hover:bg-[#262624] hover:text-white"
                disabled={isExporting}
              >
                <File className="w-4 h-4 mr-2 hover:bg-[#262624] hover:text-white" />
                Export as HTML
              </Button>

              <Button
                onClick={() => handleExport("txt")}
                variant="ghost"
                className="w-full justify-start hover:bg-[#262624] hover:text-white   "
                disabled={isExporting}
              >
                <FileText className="w-4 h-4 mr-2" />
                Export as Text
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}