import { useEffect, useRef } from 'react'
import type { InterviewMessage } from '@/types/message'
import { ActivitySubmissionCard } from './ActivitySubmissionCard'
import { AIMessage } from './AIMessage'
import { CandidateMessage } from './CandidateMessage'
import { TypingIndicator } from './TypingIndicator'

interface MessageListProps {
  messages: InterviewMessage[]
  isAiTyping?: boolean
}

export function MessageList({ messages, isAiTyping }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isAiTyping])

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
      {messages.map((message) => {
        if (message.type === 'candidate_message') {
          return <CandidateMessage key={message.id} message={message} />
        }
        if (message.type === 'activity_submission') {
          return <ActivitySubmissionCard key={message.id} message={message} />
        }
        if (message.type === 'system_notice') {
          return (
            <div
              key={message.id}
              className="mx-auto max-w-md rounded-lg bg-ink-100 px-3 py-2 text-center text-xs text-ink-600"
            >
              {message.content}
            </div>
          )
        }
        return <AIMessage key={message.id} message={message} />
      })}
      {isAiTyping ? (
        <div className="pl-1">
          <TypingIndicator />
        </div>
      ) : null}
      <div ref={endRef} />
    </div>
  )
}
