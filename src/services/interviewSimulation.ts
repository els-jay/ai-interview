import { activityFeedbackTemplates } from '@/data/assessmentFeedback'
import { interviewScenario } from '@/data/interviewScenario'
import type { ActivityFeedback, ActivitySubmission } from '@/types/assessment'
import type { InterviewAction, InterviewStep } from '@/types/interview'
import type { InterviewMessage } from '@/types/message'
import { createId, matchKeywords } from '@/lib/utils'
import {
  hasTechnicalSignal,
  respondToDebrief,
  type PathContext,
} from './interviewPath'

export interface InterviewSimulation {
  getOpeningMessage(): InterviewMessage
  getStep(stepId: string): InterviewStep | undefined
  getNextResponse(
    stepId: string,
    answer: string,
    context?: PathContext,
  ): InterviewAction & { aiMessage: string }
  getActivityIntro(activityId: string): InterviewMessage
  getActivityFeedback(
    activityId: string,
    submission?: ActivitySubmission,
  ): ActivityFeedback
  getNextStepAfterActivity(currentStepId: string): string | null
  getCompletionMessage(): InterviewMessage
}

function findStep(stepId: string) {
  return interviewScenario.steps.find((step) => step.id === stepId)
}

export const interviewSimulation: InterviewSimulation = {
  getOpeningMessage() {
    return {
      id: createId('msg'),
      type: 'ai_message',
      content: interviewScenario.openingMessage,
      timestamp: Date.now(),
    }
  },

  getStep(stepId) {
    return findStep(stepId)
  },

  getNextResponse(stepId, answer, context) {
    const trimmed = answer.trim()
    const pathContext: PathContext = context ?? {
      completedActivities: [],
      submissions: {},
      messages: [],
    }

    if (stepId === 'q-close' || stepId.startsWith('debrief-')) {
      return respondToDebrief(stepId, trimmed, pathContext)
    }

    if (
      stepId === 'q-backend-experience' &&
      trimmed.length < 24 &&
      !hasTechnicalSignal(trimmed)
    ) {
      return {
        type: 'follow_up',
        aiMessage:
          'I need a bit more than that. What have you actually built — the language, the database, something you shipped?',
        nextStepId: 'q-backend-experience',
      }
    }

    if (
      stepId === 'q-backend-experience' &&
      matchKeywords(trimmed, ['transaction', 'lock', 'optimistic', 'pessimistic', 'isolation'])
    ) {
      return {
        type: 'open_activity',
        activityId: 'diagram-arch',
        aiMessage:
          "You've already thought about two people writing the same row. I want to look at a small system with you — there's a diagram, tell me what looks wrong.",
        nextStepId: 'intro-diagram',
      }
    }

    const step = findStep(stepId)
    if (!step) {
      return respondToDebrief('q-close', trimmed, pathContext)
    }

    const matched = step.branches?.find((branch) => matchKeywords(trimmed, branch.keywords))
    const selected = matched ?? step.fallback

    if (!selected) {
      return {
        type: 'follow_up',
        aiMessage: 'Say a bit more about that.',
        nextStepId: stepId,
      }
    }

    let aiMessage = selected.response
    if (
      stepId === 'q-backend-experience' &&
      selected.id === 'branch-node-pg' &&
      matchKeywords(trimmed, ['auth', 'login', 'jwt', 'token', 'session'])
    ) {
      aiMessage =
        "You've used Node and Postgres, and you mentioned login. I'll come back to that. If two people tried to change the same row at the same time, what would you do?"
    }

    return {
      ...selected.nextAction,
      aiMessage,
      nextStepId: selected.nextAction.nextStepId ?? step.nextStepId,
    }
  },

  getActivityIntro(activityId) {
    const step = interviewScenario.steps.find((s) => s.activityId === activityId)
    return {
      id: createId('msg'),
      type: 'activity_intro',
      content:
        step?.prompt ??
        'Have a look at this, then tell me what you think.',
      timestamp: Date.now(),
      activityId,
    }
  },

  getActivityFeedback(activityId, _submission) {
    return (
      activityFeedbackTemplates[activityId] ?? {
        activityId,
        title: 'Activity feedback',
        summary: 'Prototype feedback for this activity.',
        strengths: ['Completed the activity'],
        improvements: ['Continue practising similar tasks'],
        scoreLabel: 'Completed',
        isPrototype: true,
      }
    )
  },

  getNextStepAfterActivity(currentStepId) {
    const step = findStep(currentStepId)
    if (!step) return null

    if (step.type === 'activity' && step.nextStepId) {
      return step.nextStepId
    }

    // If we're on an after-* transition, follow it
    if (step.type === 'transition' && step.nextStepId) {
      return step.nextStepId
    }

    return step.nextStepId ?? null
  },

  getCompletionMessage() {
    const completeStep = findStep('complete')
    return {
      id: createId('msg'),
      type: 'ai_message',
      content:
        completeStep?.prompt ??
        'Thank you — that concludes the interview. Preparing your sample summary.',
      timestamp: Date.now(),
    }
  },
}

export function resolveActivityStepId(activityId: string) {
  return interviewScenario.steps.find((s) => s.activityId === activityId)?.id ?? null
}
