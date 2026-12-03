import { useInterviewStore } from '@/store/interviewStore'
import { MessageList } from './MessageList'
import { ResponseComposer } from './ResponseComposer'

const DEMO_SUGGESTIONS = [
  "I've used Node and Postgres on a couple of APIs.",
  "I'd wrap the update in a transaction so they don't overwrite each other.",
]

export function ConversationPanel() {
  const messages = useInterviewStore((s) => s.messages)
  const isAiTyping = useInterviewStore((s) => s.isAiTyping)
  const conversationLocked = useInterviewStore((s) => s.conversationLocked)
  const currentActivityId = useInterviewStore((s) => s.currentActivityId)
  const pendingActivityId = useInterviewStore((s) => s.pendingActivityId)
  const submitAnswer = useInterviewStore((s) => s.submitAnswer)

  const showSuggestions =
    messages.filter((m) => m.type === 'candidate_message').length < 2
  const waitingToProceed = Boolean(pendingActivityId) && !currentActivityId

  return (
    <div className="flex min-h-[calc(100vh-7rem)] flex-col overflow-hidden rounded-[14px] border border-border bg-surface shadow-[0_1px_2px_oklch(0.145_0_0_/_0.05),0_2px_6px_oklch(0.145_0_0_/_0.05)]">
      <div className="border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-semibold text-ink-950">Interview</h2>
        <p className="text-xs text-ink-400">
          {currentActivityId
            ? 'Finish what’s on screen, then we’ll come back here.'
            : waitingToProceed
              ? 'Start when you’re ready.'
              : 'Reply below.'}
        </p>
      </div>
      <MessageList messages={messages} isAiTyping={isAiTyping} />
      <ResponseComposer
        disabled={
          conversationLocked ||
          isAiTyping ||
          Boolean(currentActivityId) ||
          waitingToProceed
        }
        onSubmit={submitAnswer}
        suggestions={showSuggestions ? DEMO_SUGGESTIONS : undefined}
        placeholder={
          currentActivityId
            ? 'Finish what’s on screen first…'
            : waitingToProceed
              ? 'Press Start on Nova’s message…'
              : 'Write a reply…'
        }
      />
    </div>
  )
}
