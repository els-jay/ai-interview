import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { sampleCandidate } from '@/data/sampleCandidate'
import { sampleJob } from '@/data/sampleJob'
import { useInterviewStore } from '@/store/interviewStore'
import { Button } from '@/components/ui/button'

export function InterviewLaunchPage() {
  const navigate = useNavigate()
  const goToPreparation = useInterviewStore((s) => s.goToPreparation)
  const sessionStatus = useInterviewStore((s) => s.sessionStatus)

  useEffect(() => {
    if (sessionStatus === 'preparation') {
      navigate('/prepare', { replace: true })
    } else if (sessionStatus === 'active') {
      navigate('/interview', { replace: true })
    } else if (sessionStatus === 'completed') {
      navigate('/summary', { replace: true })
    }
  }, [sessionStatus, navigate])

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="border-b border-white/10 bg-stage text-on-stage">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-3">
          <p className="text-xs text-on-stage-muted">
            Applications / {sampleJob.title}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden rounded-[14px] border border-border bg-surface shadow-[0_1px_2px_oklch(0.145_0_0_/_0.05),0_2px_6px_oklch(0.145_0_0_/_0.05)]"
        >
          <div className="border-b border-border px-6 py-8 sm:px-8 sm:py-10">
            <p className="text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl">
              Hireanex
            </p>
            <div className="mt-5 h-1 w-10 rounded-full bg-brand-500" />
            <h1 className="mt-6 max-w-xl text-lg font-semibold leading-snug text-ink-950 sm:text-xl">
              Interview for {sampleJob.title}
            </h1>
            <p className="mt-2 text-sm text-ink-500">
              {sampleCandidate.name} · {sampleJob.company} · {sampleJob.duration}
            </p>
          </div>

          <dl className="grid border-b border-border sm:grid-cols-3">
            {[
              { label: 'Role', value: sampleJob.title },
              { label: 'Focus', value: sampleJob.focus },
              { label: 'Format', value: sampleJob.interviewType },
            ].map((item) => (
              <div
                key={item.label}
                className="border-b border-border px-6 py-4 last:border-b-0 sm:border-b-0 sm:border-r sm:border-border sm:px-5 sm:last:border-r-0 sm:first:pl-8 sm:last:pr-8"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">
                  {item.label}
                </dt>
                <dd className="mt-1.5 text-sm leading-snug text-ink-800">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="px-6 py-6 sm:px-8">
            <Button size="lg" className="w-fit" onClick={() => goToPreparation()}>
              Proceed
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
