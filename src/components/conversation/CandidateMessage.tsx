import { motion } from 'framer-motion'
import type { InterviewMessage } from '@/types/message'
import { sampleCandidate } from '@/data/sampleCandidate'

interface CandidateMessageProps {
  message: InterviewMessage
}

export function CandidateMessage({ message }: CandidateMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-end gap-1.5"
    >
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-ink-400">You</span>
        <p className="text-xs font-semibold text-ink-800">{sampleCandidate.name}</p>
      </div>
      <div className="max-w-[85%] w-fit rounded-[10px] bg-stage px-3 py-2 text-sm leading-relaxed text-on-stage">
        {message.content}
      </div>
    </motion.div>
  )
}
