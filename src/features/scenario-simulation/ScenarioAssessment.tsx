import { useMemo, useState } from 'react'
import { loginFailureScenario } from '@/data/roleplayScenarios'
import { matchKeywords } from '@/lib/utils'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

export function ScenarioAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const [stageId, setStageId] = useState(loginFailureScenario.stages[0].id)
  const [history, setHistory] = useState<string[]>([])
  const [response, setResponse] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const stage = useMemo(
    () => loginFailureScenario.stages.find((s) => s.id === stageId)!,
    [stageId],
  )

  const advanceTo = (nextId: string, note: string) => {
    setHistory((prev) => [...prev, note])
    setStageId(nextId)
    setResponse('')
  }

  const handleOption = (optionId: string, label: string, nextStageId: string) => {
    advanceTo(nextStageId, `Chose: ${label}`)
    void optionId
  }

  const handleFreeText = () => {
    if (!response.trim()) return
    const keywordMatch = stage.keywords?.find((rule) => matchKeywords(response, rule.words))
    const next = keywordMatch?.nextStageId ?? stage.fallbackNextStageId
    if (!next) return
    advanceTo(next, `Responded: ${response.trim()}`)
  }

  const handleFinish = async () => {
    if (submitting) return
    setSubmitting(true)
    await completeActivity('scenario-login', {
      history,
      finalStageId: stageId,
    })
    setSubmitting(false)
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <ActivityInstructions
        title={loginFailureScenario.title}
        description="More detail will come in after you answer."
        guidance="Pick one of the options, or write what you’d actually do."
      />

      <div className="rounded-xl border border-border bg-ink-50 p-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-500">So far</p>
        <ol className="space-y-1.5 text-sm text-ink-700">
          {history.length === 0 ? (
            <li className="text-ink-500">Nothing yet.</li>
          ) : (
            history.map((item, index) => (
              <li key={`${item}-${index}`}>
                <span className="mr-2 text-xs font-semibold text-brand-700">{index + 1}.</span>
                {item}
              </li>
            ))
          )}
        </ol>
      </div>

      <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge>{stage.title}</Badge>
          {stage.isFinal ? <Badge variant="success">Last one</Badge> : null}
        </div>
        <p className="text-sm leading-relaxed text-ink-800">{stage.context}</p>
      </div>

      {!stage.isFinal ? (
        <>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">
              What would you do?
            </p>
            {(stage.options ?? []).map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => handleOption(option.id, option.label, option.nextStageId)}
                className="block w-full rounded-xl border border-border bg-white px-3 py-2.5 text-left text-sm text-ink-800 transition hover:border-brand-300 hover:bg-brand-50"
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-ink-500" htmlFor="scenario-response">
              Or write it yourself
            </label>
            <Textarea
              id="scenario-response"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="What would you do?"
            />
            <Button onClick={handleFreeText} disabled={!response.trim()}>
              Send
            </Button>
          </div>
        </>
      ) : (
        <Button onClick={handleFinish} disabled={submitting} className="self-start">
          I'm done
        </Button>
      )}
    </div>
  )
}
