import type { ActivityCatalogItem, InterviewScenario } from '@/types/interview'

export const activityCatalog: ActivityCatalogItem[] = [
  { id: 'diagram-arch', type: 'diagram', title: 'Diagram', shortLabel: 'Diagram' },
  { id: 'whiteboard-url', type: 'whiteboard', title: 'Sketch', shortLabel: 'Sketch' },
  { id: 'live-coding-duplicates', type: 'live-coding', title: 'Coding question', shortLabel: 'Coding' },
  { id: 'scenario-login', type: 'scenario', title: 'Login outage', shortLabel: 'Outage' },
  { id: 'code-debug-average', type: 'code-challenge', title: 'Broken function', shortLabel: 'Debugging' },
  { id: 'drag-drop-registration', type: 'drag-drop', title: 'Registration steps', shortLabel: 'Steps' },
  { id: 'roleplay-billing', type: 'roleplay', title: 'Customer', shortLabel: 'Customer' },
]

export const interviewScenario: InterviewScenario = {
  id: 'junior-swe-demo',
  jobTitle: 'Junior Software Engineer',
  companyName: 'Acme Technologies',
  interviewTitle: 'Technical interview',
  duration: '25–30 minutes',
  focus: 'Backend work and how you solve problems',
  openingMessage:
    "Hi Alex, I'm Nova. I'll be interviewing you for the junior engineer role at Acme.\n\nTell me about backend work you've actually done.",
  activities: activityCatalog.map((a) => a.id),
  steps: [
    {
      id: 'q-backend-experience',
      type: 'question',
      prompt: 'Tell me about your experience building backend applications.',
      branches: [
        {
          id: 'branch-node-pg',
          keywords: ['node', 'express', 'postgres', 'postgresql', 'rest', 'api'],
          response:
            "You've used Node and Postgres. If two people tried to change the same row at the same time, what would you do?",
          nextAction: {
            type: 'follow_up',
            nextStepId: 'q-concurrency',
          },
        },
        {
          id: 'branch-python',
          keywords: ['python', 'django', 'flask', 'fastapi'],
          response:
            'Python, ok. How do you usually handle login, and stop people hitting routes they shouldn’t?',
          nextAction: {
            type: 'follow_up',
            nextStepId: 'q-auth',
          },
        },
      ],
      fallback: {
        id: 'branch-fallback',
        keywords: [],
        response:
          'Thanks. Stay with data for a second — if two people updated the same record at once, what would you do?',
        nextAction: {
          type: 'follow_up',
          nextStepId: 'q-concurrency',
        },
      },
    },
    {
      id: 'q-concurrency',
      type: 'question',
      prompt: 'How would you handle concurrent updates to the same record?',
      branches: [
        {
          id: 'branch-transactions',
          keywords: ['transaction', 'lock', 'optimistic', 'pessimistic', 'version', 'isolation'],
          response:
            'Ok. Where does that live — in the database, or in the application?',
          nextAction: {
            type: 'follow_up',
            nextStepId: 'q-lock-where',
          },
        },
      ],
      fallback: {
        id: 'concurrency-fallback',
        keywords: [],
        response:
          "Let's look at a diagram of a small backend. Tell me what looks wrong.",
        nextAction: {
          type: 'open_activity',
          activityId: 'diagram-arch',
          nextStepId: 'intro-diagram',
        },
      },
    },
    {
      id: 'q-auth',
      type: 'question',
      prompt: 'How do you typically handle authentication?',
      branches: [
        {
          id: 'branch-jwt',
          keywords: ['jwt', 'token', 'oauth', 'session', 'middleware', 'passport'],
          response:
            'Say an expired token hits a route that needs a login. What should the API do?',
          nextAction: {
            type: 'follow_up',
            nextStepId: 'q-expired-token',
          },
        },
      ],
      fallback: {
        id: 'auth-fallback',
        keywords: [],
        response:
          "Let's look at a diagram. Tell me what you'd be worried about.",
        nextAction: {
          type: 'open_activity',
          activityId: 'diagram-arch',
          nextStepId: 'intro-diagram',
        },
      },
    },
    {
      id: 'q-expired-token',
      type: 'question',
      prompt: 'What happens if an expired token is sent?',
      branches: [
        {
          id: 'branch-reject',
          keywords: ['reject', '401', 'unauthor', 'unauthorized', 'expired', 'refresh', 'deny'],
          response:
            "That's what I'd expect. Next, look at this diagram and tell me what you'd change.",
          nextAction: {
            type: 'open_activity',
            activityId: 'diagram-arch',
            nextStepId: 'intro-diagram',
          },
        },
      ],
      fallback: {
        id: 'token-fallback',
        keywords: [],
        response:
          "Let's put that on a diagram. Tell me what looks off.",
        nextAction: {
          type: 'open_activity',
          activityId: 'diagram-arch',
          nextStepId: 'intro-diagram',
        },
      },
    },
    {
      id: 'q-lock-where',
      type: 'question',
      prompt: 'Where does that live — in the database, or in the application?',
      branches: [
        {
          id: 'branch-lock-db',
          keywords: ['database', 'postgres', 'sql', 'row', 'db', 'transaction'],
          response:
            "In the database, ok. I want to look at a small system with you. There's a diagram — tell me what looks wrong.",
          nextAction: {
            type: 'open_activity',
            activityId: 'diagram-arch',
            nextStepId: 'intro-diagram',
          },
        },
        {
          id: 'branch-lock-app',
          keywords: ['app', 'service', 'code', 'memory', 'redis', 'application'],
          response:
            "In the application, ok. Let's look at a diagram of that kind of system. Tell me what looks wrong.",
          nextAction: {
            type: 'open_activity',
            activityId: 'diagram-arch',
            nextStepId: 'intro-diagram',
          },
        },
      ],
      fallback: {
        id: 'lock-where-fallback',
        keywords: [],
        response:
          "Let's look at a diagram of a small backend. Tell me what looks wrong.",
        nextAction: {
          type: 'open_activity',
          activityId: 'diagram-arch',
          nextStepId: 'intro-diagram',
        },
      },
    },
    {
      id: 'intro-diagram',
      type: 'activity',
      activityId: 'diagram-arch',
      prompt:
        "Here's a diagram of a small backend. Click anything that looks wrong and say why.",
      nextStepId: 'debrief-diagram',
    },
    {
      id: 'debrief-diagram',
      type: 'question',
      prompt: 'Which part of that diagram would you fix first, and why?',
    },
    {
      id: 'intro-whiteboard',
      type: 'activity',
      activityId: 'whiteboard-url',
      prompt:
        "Say you're building a URL shortener. Sketch how you'd put the backend together.",
      nextStepId: 'debrief-whiteboard',
    },
    {
      id: 'debrief-whiteboard',
      type: 'question',
      prompt: 'Walk me through the sketch. Where does a new short link get saved?',
    },
    {
      id: 'intro-live-coding',
      type: 'activity',
      activityId: 'live-coding-duplicates',
      prompt:
        'Write a function that returns the numbers that show up more than once.',
      nextStepId: 'debrief-coding',
    },
    {
      id: 'debrief-coding',
      type: 'question',
      prompt: 'Talk me through how you did that.',
    },
    {
      id: 'intro-scenario',
      type: 'activity',
      activityId: 'scenario-login',
      prompt:
        "You just shipped an update and about 40% of people can't log in. What do you do first?",
      nextStepId: 'debrief-scenario',
    },
    {
      id: 'debrief-scenario',
      type: 'question',
      prompt: 'If that first move didn’t stop the failures, what’s the next call?',
    },
    {
      id: 'intro-debug',
      type: 'activity',
      activityId: 'code-debug-average',
      prompt:
        "This function should average a list of numbers. It doesn't. Can you fix it?",
      nextStepId: 'debrief-debug',
    },
    {
      id: 'debrief-debug',
      type: 'question',
      prompt: 'What was actually wrong with it?',
    },
    {
      id: 'intro-drag-drop',
      type: 'activity',
      activityId: 'drag-drop-registration',
      prompt: "Put these registration steps in the order you'd actually do them.",
      nextStepId: 'debrief-steps',
    },
    {
      id: 'debrief-steps',
      type: 'question',
      prompt: 'Why did you start with that step?',
    },
    {
      id: 'intro-roleplay',
      type: 'activity',
      activityId: 'roleplay-billing',
      prompt:
        "I'll be a customer who got charged twice. Reply the way you would if this landed with you.",
      nextStepId: 'debrief-roleplay',
    },
    {
      id: 'debrief-roleplay',
      type: 'question',
      prompt: 'What would you actually do in the next hour?',
    },
    {
      id: 'q-close',
      type: 'question',
      prompt: 'Before we wrap up, anything you want to add?',
    },
    {
      id: 'complete',
      type: 'complete',
      prompt: "That's us done. Thanks for your time.",
    },
  ],
}
