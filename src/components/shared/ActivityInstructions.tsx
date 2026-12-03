import { cn } from '@/lib/utils'

interface ActivityInstructionsProps {
  title: string
  description: string
  guidance?: string
  className?: string
}

export function ActivityInstructions({
  title,
  description,
  guidance,
  className,
}: ActivityInstructionsProps) {
  return (
    <div className={cn('space-y-1.5 border-b border-border pb-3', className)}>
      <h2 className="text-xl font-semibold tracking-tight text-ink-950">{title}</h2>
      <p className="text-sm leading-relaxed text-ink-600">{description}</p>
      {guidance ? (
        <p className="text-xs leading-relaxed text-ink-400">{guidance}</p>
      ) : null}
    </div>
  )
}
