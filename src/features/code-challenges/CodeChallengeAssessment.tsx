import Editor from '@monaco-editor/react'
import { Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { completionChallenge, debugChallenge } from '@/data/codingChallenges'
import {
  evaluateAverageDebug,
  evaluateClampCompletion,
  type SimulatedTestResult,
} from '@/services/mockEvaluation'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

type Mode = 'debug' | 'complete'

export function CodeChallengeAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const [mode, setMode] = useState<Mode>('debug')
  const challenge = mode === 'debug' ? debugChallenge : completionChallenge
  const [code, setCode] = useState(debugChallenge.starterCode)
  const [results, setResults] = useState<SimulatedTestResult[] | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const switchMode = (next: Mode) => {
    setMode(next)
    setResults(null)
    setCode(next === 'debug' ? debugChallenge.starterCode : completionChallenge.starterCode)
  }

  const handleRun = () => {
    setResults(
      mode === 'debug' ? evaluateAverageDebug(code) : evaluateClampCompletion(code),
    )
  }

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    const runResults =
      mode === 'debug' ? evaluateAverageDebug(code) : evaluateClampCompletion(code)
    setResults(runResults)
    await completeActivity('code-debug-average', {
      code,
      mode,
      results: runResults,
    })
    setSubmitting(false)
  }

  return (
    <div className="flex h-full min-h-[640px] flex-col gap-3">
      <ActivityInstructions
        title={challenge.title}
        description={challenge.instructions}
        guidance="Fix the broken one, or switch and finish the incomplete one. Then submit."
      />
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={mode === 'debug' ? 'default' : 'outline'}
          onClick={() => switchMode('debug')}
        >
          Fix the bug
        </Button>
        <Button
          size="sm"
          variant={mode === 'complete' ? 'default' : 'outline'}
          onClick={() => switchMode('complete')}
        >
          Finish the function
        </Button>
        <Badge variant="secondary" className="self-center">
          {mode === 'debug' ? 'Find what’s broken' : 'Fill in the rest'}
        </Badge>
      </div>
      <div className="overflow-hidden rounded-xl border border-border">
        <div className="flex items-center justify-between border-b border-border bg-ink-50 px-3 py-2">
          <Badge variant="outline">JavaScript</Badge>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCode(mode === 'debug' ? debugChallenge.starterCode : completionChallenge.starterCode)
              }
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>
            <Button variant="secondary" size="sm" onClick={handleRun}>
              <Play className="h-3.5 w-3.5" />
              Run
            </Button>
          </div>
        </div>
        <Editor
          height="240px"
          defaultLanguage="javascript"
          value={code}
          onChange={(value) => setCode(value ?? '')}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      <div className="rounded-xl border border-border bg-white p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
          Simulated checks
        </p>
        <div className="space-y-2">
          {challenge.testCases.map((test) => {
            const result = results?.find((r) => r.id === test.id)
            return (
              <div
                key={test.id}
                className="flex items-center justify-between rounded-lg bg-ink-50 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium text-ink-800">{test.description}</p>
                  <p className="text-xs text-ink-500">
                    {test.input} → {test.expected}
                  </p>
                </div>
                {result ? (
                  <Badge variant={result.passed ? 'success' : 'warning'}>
                    {result.passed ? 'Passed' : 'Failed'}
                  </Badge>
                ) : (
                  <Badge variant="outline">Not run</Badge>
                )}
              </div>
            )
          })}
        </div>
      </div>
      <Button onClick={handleSubmit} disabled={submitting} className="self-end">
        Submit
      </Button>
    </div>
  )
}
