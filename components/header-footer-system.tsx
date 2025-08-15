"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Calendar, Hash, FileText, User } from "lucide-react"

export interface HeaderFooterConfig {
  header: {
    enabled: boolean
    left: string
    center: string
    right: string
    showOnFirstPage: boolean
  }
  footer: {
    enabled: boolean
    left: string
    center: string
    right: string
    showOnFirstPage: boolean
  }
}

interface HeaderFooterEditorProps {
  config: HeaderFooterConfig
  onConfigChange: (config: HeaderFooterConfig) => void
  isOpen: boolean
  onClose: () => void
}

export function HeaderFooterEditor({ config, onConfigChange, isOpen, onClose }: HeaderFooterEditorProps) {
  const [localConfig, setLocalConfig] = useState<HeaderFooterConfig>(config)
  // const [activeField, setActiveField] = useState<{ section: 'header' | 'footer', position: 'left' | 'center' | 'right' } | null>(null)

  const handleSave = () => {
    onConfigChange(localConfig)
    onClose()
  }

  const insertVariable = (section: 'header' | 'footer', position: 'left' | 'center' | 'right', variable: string) => {
    const currentValue = localConfig[section][position]
    setLocalConfig((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [position]: currentValue + variable,
      },
    }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[80vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Header & Footer Settings</h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </div>
        </div>

        <Tabs defaultValue="header" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="header">Header</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
          </TabsList>

          <TabsContent value="header" className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch
                checked={localConfig.header.enabled}
                onCheckedChange={(enabled) =>
                  setLocalConfig((prev) => ({ ...prev, header: { ...prev.header, enabled } }))
                }
              />
              <Label>Enable Header</Label>
            </div>

            {localConfig.header.enabled && (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="header-left">Left</Label>
                    <Input
                      id="header-left"
                      value={localConfig.header.left}
                      onChange={(e) =>
                        setLocalConfig((prev) => ({
                          ...prev,
                          header: { ...prev.header, left: e.target.value },
                        }))
                      }
                      placeholder="Left header content"
                    />
                  </div>
                  <div>
                    <Label htmlFor="header-center">Center</Label>
                    <Input
                      id="header-center"
                      value={localConfig.header.center}
                      onChange={(e) =>
                        setLocalConfig((prev) => ({
                          ...prev,
                          header: { ...prev.header, center: e.target.value },
                        }))
                      }
                      placeholder="Center header content"
                    />
                  </div>
                  <div>
                    <Label htmlFor="header-right">Right</Label>
                    <Input
                      id="header-right"
                      value={localConfig.header.right}
                      onChange={(e) =>
                        setLocalConfig((prev) => ({
                          ...prev,
                          header: { ...prev.header, right: e.target.value },
                        }))
                      }
                      placeholder="Right header content"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={localConfig.header.showOnFirstPage}
                    onCheckedChange={(showOnFirstPage) =>
                      setLocalConfig((prev) => ({
                        ...prev,
                        header: { ...prev.header, showOnFirstPage },
                      }))
                    }
                  />
                  <Label>Show on first page</Label>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">Insert Variables</Label>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => insertVariable("header", "left", "{page}")}>
                      <Hash className="w-3 h-3 mr-1" />
                      Page Number
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => insertVariable("header", "center", "{title}")}>
                      <FileText className="w-3 h-3 mr-1" />
                      Document Title
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => insertVariable("header", "right", "{date}")}>
                      <Calendar className="w-3 h-3 mr-1" />
                      Date
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => insertVariable("header", "left", "{author}")}>
                      <User className="w-3 h-3 mr-1" />
                      Author
                    </Button>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="footer" className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch
                checked={localConfig.footer.enabled}
                onCheckedChange={(enabled) =>
                  setLocalConfig((prev) => ({ ...prev, footer: { ...prev.footer, enabled } }))
                }
              />
              <Label>Enable Footer</Label>
            </div>

            {localConfig.footer.enabled && (
              <>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="footer-left">Left</Label>
                    <Input
                      id="footer-left"
                      value={localConfig.footer.left}
                      onChange={(e) =>
                        setLocalConfig((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, left: e.target.value },
                        }))
                      }
                      placeholder="Left footer content"
                    />
                  </div>
                  <div>
                    <Label htmlFor="footer-center">Center</Label>
                    <Input
                      id="footer-center"
                      value={localConfig.footer.center}
                      onChange={(e) =>
                        setLocalConfig((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, center: e.target.value },
                        }))
                      }
                      placeholder="Center footer content"
                    />
                  </div>
                  <div>
                    <Label htmlFor="footer-right">Right</Label>
                    <Input
                      id="footer-right"
                      value={localConfig.footer.right}
                      onChange={(e) =>
                        setLocalConfig((prev) => ({
                          ...prev,
                          footer: { ...prev.footer, right: e.target.value },
                        }))
                      }
                      placeholder="Right footer content"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={localConfig.footer.showOnFirstPage}
                    onCheckedChange={(showOnFirstPage) =>
                      setLocalConfig((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, showOnFirstPage },
                      }))
                    }
                  />
                  <Label>Show on first page</Label>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-2 block">Insert Variables</Label>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => insertVariable("footer", "center", "{page}")}>
                      <Hash className="w-3 h-3 mr-1" />
                      Page Number
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => insertVariable("footer", "left", "{title}")}>
                      <FileText className="w-3 h-3 mr-1" />
                      Document Title
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => insertVariable("footer", "right", "{date}")}>
                      <Calendar className="w-3 h-3 mr-1" />
                      Date
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => insertVariable("footer", "center", "{author}")}>
                      <User className="w-3 h-3 mr-1" />
                      Author
                    </Button>
                  </div>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  )
}

export function renderHeaderFooterContent(
  template: string,
  pageNumber: number,
  totalPages: number,
  documentTitle = "Untitled Document",
  author = "Author",
  date: string = new Date().toLocaleDateString(),
): string {
  return template
    .replace(/{page}/g, pageNumber.toString())
    .replace(/{totalPages}/g, totalPages.toString())
    .replace(/{title}/g, documentTitle)
    .replace(/{author}/g, author)
    .replace(/{date}/g, date)
}
