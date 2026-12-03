import { create } from 'zustand'
import { activityCatalog, interviewScenario } from '@/data/interviewScenario'
import { getEnhancedFeedback } from '@/services/assessmentSimulation'
import { interviewSimulation } from '@/services/interviewSimulation'
import { buildCompletionSummary, debriefPrompt } from '@/services/interviewPath'
import type { ActivityFeedback, ActivitySubmission } from '@/types/assessment'
import type { InterviewSummary, SessionStatus } from '@/types/interview'
import type { InterviewMessage } from '@/types/message'
import { createId } from '@/lib/utils'

interface InterviewStore {
  sessionStatus: SessionStatus
  currentScenarioId: string
  currentStepId: string
  currentActivityId: string | null
  pendingActivityId: string | null
  messages: InterviewMessage[]
  completedActivities: string[]
  completedQuestions: string[]
  activityFeedback: Record<string, ActivityFeedback>
  submissions: Record<string, ActivitySubmission>
  progress: number
  isAiTyping: boolean
  conversationLocked: boolean
  mobileShowActivity: boolean
  summary: InterviewSummary | null

  goToPreparation: () => void
  startInterview: () => void
  addMessage: (message: InterviewMessage) => void
  setAiTyping: (value: boolean) => void
  submitAnswer: (answer: string) => Promise<void>
  openActivity: (activityId: string) => void
  startPendingActivity: () => void
  completeActivity: (activityId: string, payload?: Record<string, unknown>) => Promise<void>
  continueAfterFeedback: (fromActivityId?: string) => Promise<void>
  jumpToActivity: (activityId: string) => void
  finishInterview: () => void
  resetInterview: () => void
  setMobileShowActivity: (value: boolean) => void
}

function computeProgress(completedQuestions: string[], completedActivities: string[]) {
  const done = completedQuestions.length + completedActivities.length
  return Math.min(100, Math.round((done / 6) * 100))
}

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const useInterviewStore = create<InterviewStore>((set, get) => ({
  sessionStatus: 'intro',
  currentScenarioId: interviewScenario.id,
  currentStepId: 'q-backend-experience',
  currentActivityId: null,
  pendingActivityId: null,
  messages: [],
  completedActivities: [],
  completedQuestions: [],
  activityFeedback: {},
  submissions: {},
  progress: 0,
  isAiTyping: false,
  conversationLocked: false,
  mobileShowActivity: false,
  summary: null,

  goToPreparation() {
    set({ sessionStatus: 'preparation' })
  },

  startInterview() {
    const opening = interviewSimulation.getOpeningMessage()
    set({
      sessionStatus: 'active',
      currentStepId: 'q-backend-experience',
      currentActivityId: null,
      pendingActivityId: null,
      messages: [opening],
      completedActivities: [],
      completedQuestions: [],
      activityFeedback: {},
      submissions: {},
      progress: 0,
      isAiTyping: false,
      conversationLocked: false,
      mobileShowActivity: false,
      summary: null,
    })
  },

  addMessage(message) {
    set((state) => ({ messages: [...state.messages, message] }))
  },

  setAiTyping(value) {
    set({ isAiTyping: value })
  },

  async submitAnswer(answer) {
    const state = get()
    if (state.conversationLocked || state.isAiTyping || !answer.trim()) return

    const candidateMessage: InterviewMessage = {
      id: createId('msg'),
      type: 'candidate_message',
      content: answer.trim(),
      timestamp: Date.now(),
    }

    set((s) => ({
      messages: [...s.messages, candidateMessage],
      conversationLocked: true,
      isAiTyping: true,
    }))

    await delay(700)

    const action = interviewSimulation.getNextResponse(state.currentStepId, answer, {
      completedActivities: state.completedActivities,
      submissions: state.submissions,
      messages: [...state.messages, candidateMessage],
    })
    const completedQuestions = state.completedQuestions.includes(state.currentStepId)
      ? state.completedQuestions
      : [...state.completedQuestions, state.currentStepId]

    const aiMessage: InterviewMessage = {
      id: createId('msg'),
      type: action.type === 'open_activity' ? 'activity_intro' : 'ai_message',
      content: action.aiMessage,
      timestamp: Date.now(),
      activityId: action.activityId,
    }

    set((s) => ({
      messages: [...s.messages, aiMessage],
      completedQuestions,
      progress: computeProgress(completedQuestions, s.completedActivities),
      currentStepId: action.nextStepId ?? s.currentStepId,
      isAiTyping: false,
      conversationLocked: action.type === 'open_activity' || action.type === 'complete',
      currentActivityId: null,
      pendingActivityId:
        action.type === 'open_activity' ? action.activityId ?? null : null,
      mobileShowActivity: false,
    }))

    if (action.type === 'complete') {
      await delay(900)
      get().finishInterview()
    }
  },

  openActivity(activityId) {
    const intro = interviewSimulation.getActivityIntro(activityId)
    set((s) => ({
      currentActivityId: null,
      pendingActivityId: activityId,
      conversationLocked: true,
      mobileShowActivity: false,
      messages: s.messages.some((m) => m.activityId === activityId && m.type === 'activity_intro')
        ? s.messages
        : [...s.messages, intro],
    }))
  },

  startPendingActivity() {
    const pending = get().pendingActivityId
    if (!pending || get().completedActivities.includes(pending)) return
    set({
      currentActivityId: pending,
      pendingActivityId: null,
      mobileShowActivity: true,
      conversationLocked: true,
    })
  },

  async completeActivity(activityId, payload = {}) {
    const submission: ActivitySubmission = {
      activityId,
      payload,
      submittedAt: Date.now(),
    }
    // Keep simulated evaluation for the end summary / reviewers only — not shown mid-interview
    const feedback = getEnhancedFeedback(activityId, submission)
    const title =
      activityCatalog.find((a) => a.id === activityId)?.title ?? 'Activity'

    const completedActivities = get().completedActivities.includes(activityId)
      ? get().completedActivities
      : [...get().completedActivities, activityId]

    const submissionMessage: InterviewMessage = {
      id: createId('msg'),
      type: 'activity_submission',
      content: `You submitted: ${title}`,
      timestamp: Date.now(),
      activityId,
    }

    set((s) => ({
      submissions: { ...s.submissions, [activityId]: submission },
      activityFeedback: { ...s.activityFeedback, [activityId]: feedback },
      messages: [...s.messages, submissionMessage],
      completedActivities,
      progress: computeProgress(s.completedQuestions, completedActivities),
      currentActivityId: null,
      pendingActivityId: null,
      mobileShowActivity: false,
      isAiTyping: true,
      conversationLocked: true,
    }))

    await delay(900)
    await get().continueAfterFeedback(activityId)
  },

  async continueAfterFeedback(fromActivityId?: string) {
    const activityId = fromActivityId ?? get().currentActivityId
    if (!activityId) {
      set({ isAiTyping: false })
      return
    }

    const activityStep = interviewScenario.steps.find((s) => s.activityId === activityId)
    let nextId = activityStep?.nextStepId ?? null

    set({
      isAiTyping: true,
      conversationLocked: true,
      currentActivityId: null,
      mobileShowActivity: false,
    })
    await delay(600)

    while (nextId) {
      const peek = interviewSimulation.getStep(nextId)
      if (!peek || peek.type !== 'transition') break
      nextId = peek.nextStepId ?? null
    }

    const step = nextId ? interviewSimulation.getStep(nextId) : undefined
    if (!step) {
      set({ isAiTyping: false })
      get().finishInterview()
      return
    }

    if (step.type === 'activity' && step.activityId) {
      const intro = interviewSimulation.getActivityIntro(step.activityId)
      set((s) => ({
        messages: [...s.messages, intro],
        currentStepId: step.id,
        isAiTyping: false,
        conversationLocked: true,
        currentActivityId: null,
        pendingActivityId: step.activityId!,
        mobileShowActivity: false,
      }))
      return
    }

    if (step.type === 'complete') {
      const message = interviewSimulation.getCompletionMessage()
      set((s) => ({
        messages: [...s.messages, message],
        currentStepId: 'complete',
        isAiTyping: false,
        conversationLocked: true,
      }))
      await delay(700)
      get().finishInterview()
      return
    }

    if (step.type === 'question') {
      const content = step.id.startsWith('debrief-')
        ? debriefPrompt(activityId, get().submissions[activityId])
        : step.prompt
      if (!content) {
        set({ isAiTyping: false })
        get().finishInterview()
        return
      }
      set((s) => ({
        messages: [
          ...s.messages,
          {
            id: createId('msg'),
            type: 'ai_message',
            content,
            timestamp: Date.now(),
          },
        ],
        currentStepId: step.id,
        isAiTyping: false,
        conversationLocked: false,
      }))
      return
    }

    set({ isAiTyping: false })
    get().finishInterview()
  },

  jumpToActivity(activityId) {
    const exists = activityCatalog.some((a) => a.id === activityId)
    if (!exists) return
    // Submitted activities stay locked — review them from the chat wrap instead
    if (get().completedActivities.includes(activityId)) return

    const intro = interviewSimulation.getActivityIntro(activityId)
    set((s) => ({
      sessionStatus: 'active',
      currentActivityId: null,
      pendingActivityId: activityId,
      conversationLocked: true,
      mobileShowActivity: false,
      messages:
        s.messages.length === 0
          ? [interviewSimulation.getOpeningMessage(), intro]
          : [...s.messages, intro],
    }))
  },

  finishInterview() {
    const state = get()
    const summary = buildCompletionSummary({
      messages: state.messages,
      submissions: state.submissions,
      completedActivities: state.completedActivities,
      completedQuestions: state.completedQuestions.length,
    })
    set({
      sessionStatus: 'completed',
      summary,
      currentActivityId: null,
      pendingActivityId: null,
      conversationLocked: true,
      isAiTyping: false,
      progress: 100,
    })
  },

  resetInterview() {
    set({
      sessionStatus: 'intro',
      currentScenarioId: interviewScenario.id,
      currentStepId: 'q-backend-experience',
      currentActivityId: null,
      pendingActivityId: null,
      messages: [],
      completedActivities: [],
      completedQuestions: [],
      activityFeedback: {},
      submissions: {},
      progress: 0,
      isAiTyping: false,
      conversationLocked: false,
      mobileShowActivity: false,
      summary: null,
    })
  },

  setMobileShowActivity(value) {
    set({ mobileShowActivity: value })
  },
}))
