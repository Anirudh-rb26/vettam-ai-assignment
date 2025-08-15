import { Node, mergeAttributes } from "@tiptap/core"
import { ReactNodeViewRenderer } from "@tiptap/react"
import { NodeViewWrapper } from "@tiptap/react"

// Page Break Node View Component
function PageBreakNodeView({ deleteNode }: { deleteNode: () => void }) {
  const handlePageBreakClick = () => {
    deleteNode()
  }

  return (
    <NodeViewWrapper className="page-break-wrapper">
      <div className="page-break-indicator my-4 flex items-center justify-center cursor-pointer group" onClick={handlePageBreakClick}>
        <div className="flex-1 h-px bg-blue-300 group-hover:bg-blue-400"></div>
        <div className="px-4 py-1 bg-blue-100 group-hover:bg-blue-200 text-blue-700 text-xs font-medium rounded-full border border-blue-300 transition-colors">
          Page Break • Click to remove
        </div>
        <div className="flex-1 h-px bg-blue-300 group-hover:bg-blue-400"></div>
      </div>
    </NodeViewWrapper>
  )
}

// Custom Page Break Extension
export const PageBreak = Node.create({
  name: "pageBreak",

  group: "block",

  parseHTML() {
    return [
      {
        tag: 'div[data-type="page-break"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "page-break", style: "page-break-before: always;" })]
  },

  addNodeView() {
    return ReactNodeViewRenderer(PageBreakNodeView)
  },

  addCommands() {
    return {
      setPageBreak: () => ({ commands }) => {
        return commands.insertContent({ type: this.name })
      },
    }
  },

  addKeyboardShortcuts() {
    return {
      "Mod-Enter": () => this.editor.commands.setPageBreak(),
    }
  },
})

// Extend the Commands interface to include our custom command
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    pageBreak: {
      setPageBreak: () => ReturnType
    }
  }
}