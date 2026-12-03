import { sampleJob } from '@/data/sampleJob'
import { useInterviewStore } from '@/store/interviewStore'
import { Progress } from '@/components/ui/progress'
import { DemoActivityMenu } from './ActivityOverlay'

export function InterviewHeader() {
  const progress = useInterviewStore((s) => s.progress)

  return (
    <header className="border-b border-white/10 bg-stage text-on-stage">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-baseline gap-3">
          <p className="text-sm font-semibold tracking-tight">Hireanex</p>
          <div className="min-w-0">
            <p className="truncate text-sm text-on-stage">
              Interview
              <span className="hidden text-on-stage-muted sm:inline"> · {sampleJob.title}</span>
            </p>
            <p className="truncate text-xs text-on-stage-muted">{sampleJob.company}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden w-36 sm:block">
            <div className="mb-1 flex items-center justify-between text-[10px] text-on-stage-muted">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="bg-white/10" />
          </div>
          <DemoActivityMenu />
        </div>
      </div>
    </header>
  )
}
