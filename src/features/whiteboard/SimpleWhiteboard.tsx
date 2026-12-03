import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

const STARTER_NODES = [
  { id: 'client', label: 'Client', x: 40, y: 80 },
  { id: 'api', label: 'API', x: 220, y: 80 },
  { id: 'db', label: 'Database', x: 400, y: 80 },
]

interface SimpleWhiteboardProps {
  onCountChange: (count: number) => void
}

export function SimpleWhiteboard({ onCountChange }: SimpleWhiteboardProps) {
  const [nodes, setNodes] = useState(STARTER_NODES)
  const [notes, setNotes] = useState<string[]>([])
  const [draft, setDraft] = useState('')

  useEffect(() => {
    onCountChange(STARTER_NODES.length)
  }, [onCountChange])

  const publishCount = (nextNodes: typeof nodes, nextNotes: string[]) => {
    onCountChange(nextNodes.length + nextNotes.length)
  }

  const addNode = (label: string) => {
    const next = [
      ...nodes,
      {
        id: `${label.toLowerCase()}-${nodes.length + 1}`,
        label,
        x: 60 + (nodes.length % 4) * 120,
        y: 180 + Math.floor(nodes.length / 4) * 70,
      },
    ]
    setNodes(next)
    publishCount(next, notes)
  }

  const addNote = () => {
    if (!draft.trim()) return
    const next = [...notes, draft.trim()]
    setNotes(next)
    setDraft('')
    publishCount(nodes, next)
  }

  const clearBoard = () => {
    setNodes([])
    setNotes([])
    onCountChange(0)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {['Cache', 'Load balancer', 'Shortener service', 'Analytics'].map((label) => (
          <Button key={label} type="button" size="sm" variant="outline" onClick={() => addNode(label)}>
            Add {label}
          </Button>
        ))}
        <Button type="button" size="sm" variant="secondary" onClick={clearBoard}>
          Clear
        </Button>
      </div>

      <div className="relative h-[320px] overflow-hidden rounded-[10px] border border-border bg-[#faf8f5]">
        <svg className="absolute inset-0 h-full w-full" aria-hidden>
          {nodes.length > 1
            ? nodes.slice(0, -1).map((node, index) => {
                const next = nodes[index + 1]
                return (
                  <line
                    key={`${node.id}-${next.id}`}
                    x1={node.x + 56}
                    y1={node.y + 22}
                    x2={next.x}
                    y2={next.y + 22}
                    stroke="#cfc6ba"
                    strokeWidth="2"
                  />
                )
              })
            : null}
        </svg>
        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute rounded-md border border-ink-900/15 bg-white px-3 py-2 text-xs font-medium text-ink-900 shadow-sm"
            style={{ left: node.x, top: node.y }}
          >
            {node.label}
          </div>
        ))}
        {nodes.length === 0 ? (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-ink-400">
            Add a few boxes to sketch it
          </p>
        ) : null}
      </div>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a note…"
          className="h-10 flex-1 rounded-md border border-border bg-white px-3 text-sm"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addNote()
            }
          }}
        />
        <Button type="button" variant="outline" onClick={addNote}>
          Add note
        </Button>
      </div>
      {notes.length > 0 ? (
        <ul className="space-y-1 text-sm text-ink-600">
          {notes.map((note) => (
            <li key={note}>— {note}</li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
