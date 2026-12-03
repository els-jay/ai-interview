export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 py-1" aria-label="Nova is writing">
      <span className="text-xs text-ink-400">Nova is writing</span>
      <span className="inline-flex gap-0.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1 w-1 animate-pulse rounded-full bg-ink-400"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        ))}
      </span>
    </div>
  )
}
