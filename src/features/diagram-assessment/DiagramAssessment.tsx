import {
  Background,
  Controls,
  ReactFlow,
  type Node,
} from '@xyflow/react'
import { useState, type MouseEvent } from 'react'
import {
  diagramChallenge,
  diagramEdges,
  diagramNodes,
} from '@/data/diagramChallenges'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type FlaggedIssue = {
  nodeId: string
  label: string
  note: string
}

function styleNodes(base: Node[], flaggedIds: string[], activeId: string | null): Node[] {
  return base.map((n) => {
    const flagged = flaggedIds.includes(n.id)
    const active = n.id === activeId
    const originalBg = (diagramNodes.find((d) => d.id === n.id)?.style as { background?: string })
      ?.background
    return {
      ...n,
      style: {
        ...n.style,
        background: active ? '#feefd9' : flagged ? '#fff8f0' : originalBg,
        boxShadow: active
          ? '0 0 0 2px #f59a3c'
          : flagged
            ? '0 0 0 1.5px #f59a3c'
            : undefined,
        border: active || flagged ? '1px solid #f59a3c' : (n.style as { border?: string })?.border,
      },
    }
  })
}

export function DiagramAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const [flagged, setFlagged] = useState<FlaggedIssue[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [nodes, setNodes] = useState<Node[]>(() => styleNodes(diagramNodes, [], null))
  const [submitting, setSubmitting] = useState(false)

  const syncNodes = (nextFlagged: FlaggedIssue[], nextActive: string | null) => {
    setNodes(styleNodes(diagramNodes, nextFlagged.map((f) => f.nodeId), nextActive))
  }

  const onNodeClick = (_: MouseEvent, node: Node) => {
    if (submitting) return
    const label = String(node.data.label ?? node.id)
    const existing = flagged.find((f) => f.nodeId === node.id)

    if (existing) {
      setActiveId(node.id)
      syncNodes(flagged, node.id)
      return
    }

    const next = [...flagged, { nodeId: node.id, label, note: '' }]
    setFlagged(next)
    setActiveId(node.id)
    syncNodes(next, node.id)
  }

  const updateNote = (nodeId: string, note: string) => {
    setFlagged((prev) => prev.map((f) => (f.nodeId === nodeId ? { ...f, note } : f)))
  }

  const removeIssue = (nodeId: string) => {
    const next = flagged.filter((f) => f.nodeId !== nodeId)
    const nextActive = activeId === nodeId ? (next[0]?.nodeId ?? null) : activeId
    setFlagged(next)
    setActiveId(nextActive)
    syncNodes(next, nextActive)
  }

  const activeIssue = flagged.find((f) => f.nodeId === activeId) ?? null
  const canSubmit =
    flagged.length > 0 && flagged.some((f) => f.note.trim().length > 0) && !submitting

  const handleSubmit = async () => {
    if (!canSubmit) return
    setSubmitting(true)
    await completeActivity('diagram-arch', {
      selectedNodeIds: flagged.map((f) => f.nodeId),
      issues: flagged,
      explanation: flagged.map((f) => `${f.label}: ${f.note}`).join('\n'),
    })
    setSubmitting(false)
  }

  const handleReset = () => {
    setFlagged([])
    setActiveId(null)
    setNodes(styleNodes(diagramNodes, [], null))
  }

  return (
    <div className="flex min-h-[560px] flex-col gap-4">
      <ActivityInstructions
        title={diagramChallenge.title}
        description="Click a box that looks wrong, then write why. Do the same for anything else you notice."
        guidance="You can remove a note if you change your mind."
      />

      <div className="h-[300px] overflow-hidden rounded-[10px] border border-border bg-white">
        <ReactFlow
          nodes={nodes}
          edges={diagramEdges}
          onNodeClick={onNodeClick}
          fitView
          proOptions={{ hideAttribution: true }}
          nodesDraggable={false}
          nodesConnectable={false}
        >
          <Background gap={18} size={1} color="#e6e0d8" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>

      <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="rounded-[10px] border border-border bg-surface p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
            Your notes
          </p>
          {flagged.length === 0 ? (
            <p className="text-sm text-ink-500">
              Click a box on the diagram to start.
            </p>
          ) : (
            <ul className="space-y-1">
              {flagged.map((issue) => (
                <li key={issue.nodeId}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(issue.nodeId)
                      syncNodes(flagged, issue.nodeId)
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm',
                      activeId === issue.nodeId
                        ? 'bg-brand-100 text-brand-900'
                        : 'text-ink-700 hover:bg-ink-50',
                    )}
                  >
                    <span className="truncate">{issue.label}</span>
                    <span className="ml-2 text-[10px] text-ink-400">
                      {issue.note.trim() ? 'Noted' : 'Add note'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-[10px] border border-border bg-surface p-3">
          {activeIssue ? (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                    What’s wrong with it?
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink-950">{activeIssue.label}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => removeIssue(activeIssue.nodeId)}
                >
                  Remove
                </Button>
              </div>
              <Textarea
                key={activeIssue.nodeId}
                value={activeIssue.note}
                onChange={(e) => updateNote(activeIssue.nodeId, e.target.value)}
                placeholder={`What’s wrong with ${activeIssue.label}?`}
                className="min-h-[110px]"
                autoFocus
              />
              <p className="text-xs text-ink-400">
                Finished with this one? Click another box.
              </p>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-ink-500">
              Click a box, then say what’s wrong with it.
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" onClick={handleReset}>
          Reset
        </Button>
        <Button onClick={handleSubmit} disabled={!canSubmit}>
          Submit
        </Button>
      </div>
    </div>
  )
}
