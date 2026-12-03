export type ActivityType =
  | 'diagram'
  | 'whiteboard'
  | 'live-coding'
  | 'scenario'
  | 'code-challenge'
  | 'drag-drop'
  | 'roleplay'

export type ActivityStatus = 'not_started' | 'in_progress' | 'completed'

export interface ActivityDefinition {
  id: string
  type: ActivityType
  title: string
  description: string
  introMessage: string
}

export interface ActivitySubmission {
  activityId: string
  payload: Record<string, unknown>
  submittedAt: number
}

export interface ActivityFeedback {
  activityId: string
  title: string
  summary: string
  strengths: string[]
  improvements: string[]
  scoreLabel: string
  isPrototype: true
}

export interface DiagramIssue {
  id: string
  nodeId: string
  label: string
  explanation: string
}

export interface CodingTestCase {
  id: string
  input: string
  expected: string
  description: string
}

export interface CodingChallenge {
  id: string
  title: string
  instructions: string
  language: string
  starterCode: string
  solutionHint: string
  testCases: CodingTestCase[]
  mode?: 'debug' | 'complete' | 'live'
}

export interface DragDropItem {
  id: string
  label: string
  description?: string
}

export interface RoleplayTurn {
  id: string
  speaker: 'persona' | 'system'
  content: string
  keywords?: string[]
  nextTurnId?: string
  fallbackNextTurnId?: string
}

export interface ScenarioStage {
  id: string
  title: string
  context: string
  options?: { id: string; label: string; nextStageId: string }[]
  keywords?: { words: string[]; nextStageId: string }[]
  fallbackNextStageId?: string
  isFinal?: boolean
}
