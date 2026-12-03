import { ConversationPanel } from '@/components/conversation/ConversationPanel'
import { ActivityOverlay } from './ActivityOverlay'
import { InterviewHeader } from './InterviewHeader'

export function InterviewShell() {
  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <InterviewHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-4 sm:px-5 sm:py-6">
        <ConversationPanel />
      </main>
      <ActivityOverlay />
    </div>
  )
}
