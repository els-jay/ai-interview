import { activityFeedbackTemplates } from '@/data/assessmentFeedback'
import type { ActivityFeedback, ActivitySubmission } from '@/types/assessment'
import {
  evaluateAverageDebug,
  evaluateClampCompletion,
  evaluateDiagramSelection,
  evaluateDuplicatesCode,
  evaluateSequence,
} from './mockEvaluation'

export function getEnhancedFeedback(
  activityId: string,
  submission: ActivitySubmission,
): ActivityFeedback {
  const base = activityFeedbackTemplates[activityId] ?? {
    activityId,
    title: 'Activity feedback',
    summary: 'Prototype feedback for this activity.',
    strengths: ['Completed the activity'],
    improvements: ['Continue practising similar tasks'],
    scoreLabel: 'Completed',
    isPrototype: true as const,
  }

  if (activityId === 'diagram-arch') {
    const selected = (submission.payload.selectedNodeIds as string[]) ?? []
    const result = evaluateDiagramSelection(selected)
    const total = result.matched.length + result.missed.length

    if (result.matched.length === 0) {
      return {
        activityId,
        title: 'Diagram assessment feedback',
        scoreLabel: 'Intended issues not selected',
        summary:
          'You submitted the diagram review, but none of the intended problem components were selected. In this sample, look for the client bypassing the API gateway to Payment Service, and every service sharing one database. Prototype feedback only — not a hiring score.',
        strengths: ['Inspected the architecture diagram and submitted a review'],
        improvements: result.missed.map(
          (issue) => `${issue.label} — ${issue.explanation}`,
        ),
        isPrototype: true,
      }
    }

    if (result.missed.length === 0) {
      return {
        activityId,
        title: 'Diagram assessment feedback',
        scoreLabel: `All ${total} intended issues found`,
        summary:
          'You selected the intended problem areas in this sample architecture. Prototype feedback only — not a hiring score.',
        strengths: result.matched.map((issue) => issue.label),
        improvements: [
          'In a live interview, also discuss how you would fix each issue',
        ],
        isPrototype: true,
      }
    }

    return {
      activityId,
      title: 'Diagram assessment feedback',
      scoreLabel: `Found ${result.matched.length} of ${total} intended issues`,
      summary: `You correctly flagged ${result.matched.length} intended issue(s). ${result.missed.length} intended issue(s) were still open. Prototype feedback only — not a hiring score.`,
      strengths: result.matched.map((issue) => `Selected: ${issue.label}`),
      improvements: result.missed.map(
        (issue) => `Missed: ${issue.label} — ${issue.explanation}`,
      ),
      isPrototype: true,
    }
  }

  if (activityId === 'live-coding-duplicates') {
    const code = String(submission.payload.code ?? '')
    const results = evaluateDuplicatesCode(code)
    const passed = results.filter((r) => r.passed).length
    return {
      ...base,
      scoreLabel: `${passed}/${results.length} simulated tests passed`,
      summary: `Simulated test run: ${passed} of ${results.length} passed. ${base.summary}`,
    }
  }

  if (activityId === 'code-debug-average') {
    const code = String(submission.payload.code ?? '')
    const results = evaluateAverageDebug(code)
    const passed = results.filter((r) => r.passed).length
    return {
      ...base,
      scoreLabel: `${passed}/${results.length} simulated checks passed`,
      summary: `Debugging checks: ${passed} of ${results.length} passed. ${base.summary}`,
    }
  }

  if (activityId === 'code-complete-clamp') {
    const code = String(submission.payload.code ?? '')
    const results = evaluateClampCompletion(code)
    const passed = results.filter((r) => r.passed).length
    return {
      ...base,
      scoreLabel: `${passed}/${results.length} simulated tests passed`,
      summary: `Completion checks: ${passed} of ${results.length} passed. ${base.summary}`,
    }
  }

  if (activityId === 'drag-drop-registration') {
    const order = (submission.payload.order as string[]) ?? []
    const result = evaluateSequence(order)
    return {
      ...base,
      scoreLabel: result.scoreLabel,
      summary: `${result.scoreLabel}. ${result.explanation} Prototype feedback only.`,
    }
  }

  return base
}
