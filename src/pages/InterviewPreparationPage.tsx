import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { sampleJob } from '@/data/sampleJob'
import { useInterviewStore } from '@/store/interviewStore'
import { Button } from '@/components/ui/button'

export function InterviewPreparationPage() {
  const navigate = useNavigate()
  const startInterview = useInterviewStore((s) => s.startInterview)
  const sessionStatus = useInterviewStore((s) => s.sessionStatus)

  useEffect(() => {
    if (sessionStatus === 'active') {
      navigate('/interview', { replace: true })
    }
  }, [sessionStatus, navigate])

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-stage text-on-stage">
        <div className="mx-auto flex max-w-2xl items-baseline gap-3 px-5 py-3">
          <p className="text-sm font-semibold tracking-tight">Hireanex</p>
          <p className="text-xs text-on-stage-muted">Before you start</p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-8 px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h1 className="text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
            Before you start
          </h1>
          <div className="max-w-lg space-y-3 text-[15px] leading-relaxed text-ink-600">
            <p>
              You’re interviewing for {sampleJob.title} at {sampleJob.company}. Set aside about
              half an hour.
            </p>
            <p>
              Nova will ask about work you’ve done. At a few points you’ll be asked to look at
              something on screen — a diagram, a bit of code, or a situation from the job. Answer
              the way you would with a person. There’s no clock running.
            </p>
          </div>
        </motion.div>

        <Button size="lg" className="w-fit" onClick={() => startInterview()}>
          Start interview
          <ArrowRight className="h-4 w-4" />
        </Button>
      </main>
    </div>
  )
}
