export type MessageType =
  | 'ai_message'
  | 'candidate_message'
  | 'system_notice'
  | 'activity_intro'
  | 'activity_submission'

export interface InterviewMessage {
  id: string
  type: MessageType
  content: string
  timestamp: number
  activityId?: string
  meta?: Record<string, string>
}
