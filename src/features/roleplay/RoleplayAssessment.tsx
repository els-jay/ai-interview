import { useMemo, useState } from 'react'
import { roleplayScenario } from '@/data/roleplayScenarios'
import { createId, matchKeywords } from '@/lib/utils'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface LocalMessage {
  id: string
  speaker: 'persona' | 'candidate'
  content: string
}

export function RoleplayAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const [turnId, setTurnId] = useState(roleplayScenario.turns[0].id)
  const [messages, setMessages] = useState<LocalMessage[]>([
    {
      id: createId('rp'),
      speaker: 'persona',
      content: roleplayScenario.opening,
    },
  ])
  const [response, setResponse] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const turn = useMemo(
    () => roleplayScenario.turns.find((t) => t.id === turnId),
    [turnId],
  )

  const suggestions = [
    "I'm sorry you've had to chase this. I'll investigate the duplicate charge and start a refund request now.",
    "I understand your frustration. I'll escalate this, own the ticket myself, and email confirmation within 24 hours.",
  ]

  const handleRespond = () => {
    if (!response.trim() || !turn || done) return

    const candidateText = response.trim()
    setMessages((prev) => [
      ...prev,
      { id: createId('rp'), speaker: 'candidate', content: candidateText },
    ])
    setResponse('')

    const matched =
      turn.keywords && turn.keywords.length > 0
        ? matchKeywords(candidateText, turn.keywords)
        : true

    const nextId = matched
      ? turn.nextTurnId
      : turn.fallbackNextTurnId ?? turn.nextTurnId

    if (!nextId || nextId === 'done') {
      setDone(true)
      return
    }

    const nextTurn = roleplayScenario.turns.find((t) => t.id === nextId)
    if (!nextTurn) {
      setDone(true)
      return
    }

    setTurnId(nextTurn.id)
    setMessages((prev) => [
      ...prev,
      { id: createId('rp'), speaker: 'persona', content: nextTurn.content },
    ])

    if (!nextTurn.nextTurnId || nextTurn.nextTurnId === 'done') {
      // After persona's final acknowledgment, allow finish
      if (nextTurn.id === 'turn-3') {
        setDone(true)
      }
    }
  }

  const handleFinish = async () => {
    if (submitting) return
    setSubmitting(true)
    await completeActivity('roleplay-billing', {
      messages,
      turnsCompleted: messages.filter((m) => m.speaker === 'candidate').length,
    })
    setSubmitting(false)
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <ActivityInstructions
        title={roleplayScenario.title}
        description={roleplayScenario.situation}
        guidance="Reply the way you would if this came in on a ticket."
      />

      <div className="rounded-xl border border-border bg-white p-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Badge>{roleplayScenario.persona.name}</Badge>
          <Badge variant="secondary">{roleplayScenario.persona.role}</Badge>
        </div>
        <p className="text-xs text-ink-500">{roleplayScenario.persona.tone}</p>
      </div>

      <div className="max-h-[280px] space-y-2 overflow-y-auto rounded-xl border border-border bg-ink-50 p-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`rounded-xl px-3 py-2 text-sm ${
              message.speaker === 'persona'
                ? 'bg-white text-ink-800'
                : 'ml-6 bg-ink-900 text-white'
            }`}
          >
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide opacity-70">
              {message.speaker === 'persona' ? roleplayScenario.persona.name : 'You'}
            </p>
            {message.content}
          </div>
        ))}
      </div>

      {!done ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setResponse(suggestion)}
                className="rounded-full border border-border bg-white px-3 py-1 text-xs text-ink-600 hover:bg-brand-50"
              >
                Try this reply
              </button>
            ))}
          </div>
          <Textarea
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="Your reply…"
          />
          <Button onClick={handleRespond} disabled={!response.trim()}>
            Send reply
          </Button>
        </div>
      ) : (
        <Button onClick={handleFinish} disabled={submitting} className="self-start">
          I'm done
        </Button>
      )}
    </div>
  )
}