import type { ActivityFeedback } from '@/types/assessment'

export const activityFeedbackTemplates: Record<string, ActivityFeedback> = {
  'diagram-arch': {
    activityId: 'diagram-arch',
    title: 'Diagram assessment feedback',
    summary:
      'You reviewed the architecture and flagged design risks. This is prototype feedback based on your selections — not a validated hiring score.',
    strengths: [
      'Looked for security and coupling issues',
      'Connected observations to practical risks',
    ],
    improvements: [
      'Also consider service-to-service authentication',
      'Call out observability gaps when relevant',
    ],
    scoreLabel: 'Solid awareness',
    isPrototype: true,
  },
  'whiteboard-url': {
    activityId: 'whiteboard-url',
    title: 'Whiteboard design feedback',
    summary:
      'Your design includes a client, API layer and persistent storage. Consider caching and high request volumes. Prototype feedback only.',
    strengths: ['Organised thinking visually', 'Covered core request path'],
    improvements: ['Add caching and rate limiting', 'Discuss ID generation uniqueness'],
    scoreLabel: 'Clear structure',
    isPrototype: true,
  },
  'live-coding-duplicates': {
    activityId: 'live-coding-duplicates',
    title: 'Live coding feedback',
    summary:
      'You worked through the duplicate-detection problem in the editor. Simulated tests were used — this is not production code evaluation.',
    strengths: ['Engaged with the problem statement', 'Used the editor and test panel'],
    improvements: ['Discuss time/space trade-offs', 'Handle edge cases explicitly'],
    scoreLabel: 'Practical attempt',
    isPrototype: true,
  },
  'scenario-login': {
    activityId: 'scenario-login',
    title: 'Scenario simulation feedback',
    summary:
      'You adapted as new incident information appeared. Prototype feedback only — not a real incident assessment.',
    strengths: ['Prioritised impact and investigation', 'Considered communication'],
    improvements: ['Balance rollback speed with diagnosis', 'Document ownership clearly'],
    scoreLabel: 'Calm under pressure',
    isPrototype: true,
  },
  'code-debug-average': {
    activityId: 'code-debug-average',
    title: 'Debugging feedback',
    summary:
      'You inspected faulty code and attempted a fix. Results are simulated for this prototype.',
    strengths: ['Focused on incorrect behaviour', 'Used tests as a guide'],
    improvements: ['Check loop bounds carefully', 'Handle empty inputs explicitly'],
    scoreLabel: 'Methodical debugging',
    isPrototype: true,
  },
  'drag-drop-registration': {
    activityId: 'drag-drop-registration',
    title: 'Sequencing feedback',
    summary:
      'You ordered the registration workflow steps. Feedback is based on the predefined preferred sequence.',
    strengths: ['Understood process dependencies', 'Kept validation early'],
    improvements: ['Confirm where verification gates completion'],
    scoreLabel: 'Process awareness',
    isPrototype: true,
  },
  'roleplay-billing': {
    activityId: 'roleplay-billing',
    title: 'Role-play feedback',
    summary:
      'You handled a frustrated customer conversation across multiple turns. Communication feedback is simulated for demonstration.',
    strengths: ['Acknowledged frustration', 'Offered concrete next steps'],
    improvements: ['Set clear timelines and ownership', 'Confirm follow-up channel'],
    scoreLabel: 'Empathetic communication',
    isPrototype: true,
  },
}
