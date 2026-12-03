import type { ActivityFeedback, ActivityType } from './assessment'
import type { InterviewMessage } from './message'

export type SessionStatus = 'intro' | 'preparation' | 'active' | 'completed'

export type InterviewActionType =
  | 'follow_up'
  | 'open_activity'
  | 'continue'
  | 'complete'

export interface InterviewAction {
  type: InterviewActionType
  message?: string
  activityId?: string
  nextStepId?: string
  delayMs?: number
}

export interface FollowUpBranch {
  id: string
  keywords: string[]
  response: string
  nextAction: InterviewAction
}

export interface InterviewStep {
  id: string
  type: 'question' | 'activity' | 'transition' | 'complete'
  prompt?: string
  activityId?: string
  branches?: FollowUpBranch[]
  fallback?: FollowUpBranch
  nextStepId?: string
}

export interface InterviewScenario {
  id: string
  jobTitle: string
  companyName: string
  interviewTitle: string
  duration: string
  focus: string
  openingMessage: string
  steps: InterviewStep[]
  activities: string[]
}

export interface SampleJob {
  id: string
  title: string
  company: string
  location: string
  interviewType: string
  duration: string
  focus: string
  instructions: string[]
}

export interface SampleCandidate {
  id: string
  name: string
  email: string
  role: string
}

export interface InterviewSummary {
  jobTitle: string
  companyName: string
  questionsCompleted: number
  activitiesCompleted: string[]
  categories: {
    name: string
    score: number
    note: string
  }[]
  strengths: string[]
  improvements: string[]
  closingMessage: string
  isPrototype: true
}

export interface InterviewStateShape {
  sessionStatus: SessionStatus
  currentScenarioId: string
  currentStepId: string
  currentActivityId: string | null
  messages: InterviewMessage[]
  completedActivities: string[]
  completedQuestions: string[]
  activityFeedback: Record<string, ActivityFeedback>
  progress: number
  isAiTyping: boolean
  conversationLocked: boolean
  mobileShowActivity: boolean
}

export type ActivityCatalogItem = {
  id: string
  type: ActivityType
  title: string
  shortLabel: string
}
