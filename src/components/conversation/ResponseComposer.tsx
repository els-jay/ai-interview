import { Send } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface ResponseComposerProps {
  disabled?: boolean
  placeholder?: string
  onSubmit: (value: string) => void
  suggestions?: string[]
}

export function ResponseComposer({
  disabled,
  placeholder = 'Write a reply…',
  onSubmit,
  suggestions,
}: ResponseComposerProps) {
  const [value, setValue] = useState('')

  const handleSubmit = () => {
    if (!value.trim() || disabled) return
    onSubmit(value)
    setValue('')
  }

  return (
    <div className="space-y-2 border-t border-border bg-surface p-3">
      {suggestions && suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={disabled}
              onClick={() => setValue(suggestion)}
              className="rounded border border-border bg-ink-50 px-2.5 py-1 text-left text-[11px] text-ink-600 transition hover:border-ink-300 hover:bg-white disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      ) : null}
      <div className="flex gap-2">
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="min-h-[68px] resize-none rounded-md"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit()
            }
          }}
        />
        <Button
          aria-label="Send"
          disabled={disabled || !value.trim()}
          onClick={handleSubmit}
          className="h-auto self-end"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}