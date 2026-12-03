import type { RoleplayTurn, ScenarioStage } from '@/types/assessment'

export const roleplayScenario = {
  id: 'roleplay-billing',
  title: 'A customer was charged twice',
  persona: {
    name: 'Jordan Lee',
    role: 'Customer',
    tone: 'Annoyed. They’ll settle if you’re specific.',
  },
  situation:
    'Jordan got charged twice for the monthly plan. They’ve already written in twice.',
  opening:
    "I've been charged twice for my subscription, and nobody has helped me. I want this fixed today.",
  turns: [
    {
      id: 'turn-1',
      speaker: 'persona',
      content:
        "I've been charged twice for my subscription, and nobody has helped me. I want this fixed today.",
      keywords: ['sorry', 'apolog', 'refund', 'investigate', 'help', 'understand'],
      nextTurnId: 'turn-2',
      fallbackNextTurnId: 'turn-2-pushback',
    },
    {
      id: 'turn-2',
      speaker: 'persona',
      content:
        "I've already contacted support twice. Why should I trust you will actually resolve this?",
      keywords: ['timeline', 'escalat', 'confirm', 'owner', 'follow', 'refund', 'track'],
      nextTurnId: 'turn-3',
      fallbackNextTurnId: 'turn-3',
    },
    {
      id: 'turn-2-pushback',
      speaker: 'persona',
      content:
        "That doesn't reassure me. I've already contacted support twice. Be specific — what will you do right now?",
      keywords: ['refund', 'ticket', 'escalat', 'timeline', 'manager'],
      nextTurnId: 'turn-3',
      fallbackNextTurnId: 'turn-3',
    },
    {
      id: 'turn-3',
      speaker: 'persona',
      content:
        'Alright. If you process a refund and confirm by email within 24 hours, I can wait. Please make sure someone owns this.',
      keywords: [],
      nextTurnId: 'done',
    },
  ] satisfies RoleplayTurn[],
}

export const loginFailureScenario = {
  id: 'scenario-login',
  title: "People can't log in",
  stages: [
    {
      id: 'stage-1',
      title: 'Just happened',
      context:
        "You shipped an update and about 40% of people can't log in. What do you do first?",
      options: [
        {
          id: 'opt-triage',
          label: 'Check how bad it is, look at the dashboards, and get people on a call',
          nextStageId: 'stage-2',
        },
        {
          id: 'opt-rollback',
          label: 'Roll it back straight away, before looking',
          nextStageId: 'stage-2b',
        },
        {
          id: 'opt-wait',
          label: 'Wait 15 minutes and see if it clears',
          nextStageId: 'stage-2c',
        },
      ],
      keywords: [
        { words: ['monitor', 'dashboard', 'log', 'rollback', 'incident', 'triage', 'check'], nextStageId: 'stage-2' },
      ],
      fallbackNextStageId: 'stage-2',
    },
    {
      id: 'stage-2',
      title: 'Login service looks fine',
      context:
        'The login service itself looks fine. Where do you look next?',
      options: [
        {
          id: 'opt-deploy-diff',
          label: 'Look at what just shipped — the diff, config, and anything it depends on',
          nextStageId: 'stage-3',
        },
        {
          id: 'opt-blame-users',
          label: 'Ask people to clear cookies and try again',
          nextStageId: 'stage-3b',
        },
      ],
      keywords: [
        { words: ['deploy', 'config', 'database', 'cache', 'gateway', 'diff', 'release'], nextStageId: 'stage-3' },
      ],
      fallbackNextStageId: 'stage-3',
    },
    {
      id: 'stage-2b',
      title: 'Rolling it back',
      context:
        'The rollback is going out, but some regions are still failing. What now?',
      options: [
        {
          id: 'opt-verify-rollback',
          label: 'Check the rollback actually finished, then look at what’s still failing',
          nextStageId: 'stage-3',
        },
      ],
      fallbackNextStageId: 'stage-3',
    },
    {
      id: 'stage-2c',
      title: 'Still broken',
      context:
        'Fifteen minutes later it’s the same, and support tickets are piling up. What do you do?',
      options: [
        {
          id: 'opt-escalate',
          label: 'Call it an incident, tell people, and start looking',
          nextStageId: 'stage-2',
        },
      ],
      fallbackNextStageId: 'stage-2',
    },
    {
      id: 'stage-3',
      title: 'It lines up with the release',
      context:
        'The failures started the moment the release went out. What do you do next, and who do you tell?',
      options: [
        {
          id: 'opt-mitigate',
          label: 'Roll it back or flip the flag, tell people the status, then find the cause',
          nextStageId: 'stage-final',
        },
      ],
      keywords: [
        {
          words: ['rollback', 'flag', 'communicate', 'stakeholder', 'root', 'postmortem'],
          nextStageId: 'stage-final',
        },
      ],
      fallbackNextStageId: 'stage-final',
    },
    {
      id: 'stage-3b',
      title: 'Cookies didn’t fix it',
      context:
        'Clearing cookies only helps a few people. It still tracks with the new release. What now?',
      options: [
        {
          id: 'opt-back-to-investigate',
          label: 'Stop asking users to retry and look at the release',
          nextStageId: 'stage-3',
        },
      ],
      fallbackNextStageId: 'stage-3',
    },
    {
      id: 'stage-final',
      title: 'It’s settling',
      context:
        'Ok. It’s being rolled back. In a sentence or two, what did you do and why?',
      isFinal: true,
    },
  ] satisfies ScenarioStage[],
}

export const registrationSequence = {
  id: 'drag-drop-registration',
  title: 'Signing someone up',
  description: 'Put these in the order you’d actually register someone.',
  items: [
    { id: 'step-validate', label: 'Check their details' },
    { id: 'step-create', label: 'Create the account' },
    { id: 'step-store', label: 'Save it' },
    { id: 'step-email', label: 'Send the confirmation email' },
    { id: 'step-confirm', label: 'Mark them as signed up' },
  ],
  expectedOrder: ['step-validate', 'step-create', 'step-store', 'step-email', 'step-confirm'],
  explanation:
    'Validate first, then create and persist the account, send verification, and finally confirm registration once verified.',
}
