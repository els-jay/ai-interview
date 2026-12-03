import * as ProgressPrimitive from '@radix-ui/react-progress'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/utils'

export function Progress({
  className,
  value = 0,
  ...props
}: ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      className={cn('relative h-1.5 w-full overflow-hidden rounded-sm bg-ink-100', className)}
      value={value}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="h-full w-full flex-1 rounded-sm bg-brand-400 transition-transform duration-500"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}
