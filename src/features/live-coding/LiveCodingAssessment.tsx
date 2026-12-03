import Editor from '@monaco-editor/react'
import { Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { liveCodingChallenge } from '@/data/codingChallenges'
import { evaluateDuplicatesCode } from '@/services/mockEvaluation'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { SimulatedTestResult } from '@/services/mockEvaluation'

export function LiveCodingAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const [code, setCode] = useState(liveCodingChallenge.starterCode)
  const [results, setResults] = useState<SimulatedTestResult[] | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleRun = () => {
    setResults(evaluateDuplicatesCode(code))
  }

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    const runResults = evaluateDuplicatesCode(code)
    setResults(runResults)
    await completeActivity('live-coding-duplicates', {
      code,
      results: runResults,
    })
    setSubmitting(false)
  }

  return (
    <div className="flex h-full min-h-[640px] flex-col gap-3">
      <ActivityInstructions
        title={liveCodingChallenge.title}
        description={liveCodingChallenge.instructions}
        guidance="Run checks your answer against the examples."
      />
      <div className="overflow-hidden rounded-xl border border-border">
        <div className="flex items-center justify-between border-b border-border bg-ink-50 px-3 py-2">
          <Badge variant="secondary">JavaScript</Badge>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setCode(liveCodingChallenge.starterCode)}>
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
          height="260px"
          defaultLanguage="javascript"
          value={code}
          onChange={(value) => setCode(value ?? '')}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
          }}
        />
      </div>
      <div className="rounded-xl border border-border bg-white p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
          Simulated test cases
        </p>
        <div className="space-y-2">
          {liveCodingChallenge.testCases.map((test) => {
            const result = results?.find((r) => r.id === test.id)
            return (
              <div
                key={test.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-ink-50 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium text-ink-800">{test.description}</p>
                  <p className="text-xs text-ink-500">
                    Input {test.input} → expected {test.expected}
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