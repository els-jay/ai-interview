import { activityCatalog } from '@/data/interviewScenario'
import { sampleCandidate } from '@/data/sampleCandidate'
import type { ActivitySubmission } from '@/types/assessment'
import type { InterviewSummary } from '@/types/interview'
import type { InterviewMessage } from '@/types/message'
import type { InterviewAction } from '@/types/interview'
import {
  evaluateAverageDebug,
  evaluateClampCompletion,
  evaluateDiagramSelection,
  evaluateDuplicatesCode,
  evaluateSequence,
} from './mockEvaluation'

export interface PathContext {
  completedActivities: string[]
  submissions: Record<string, ActivitySubmission>
  messages: InterviewMessage[]
}

const MAX_TASKS = 3

const SPOKEN: Record<string, string> = {
  'diagram-arch': 'the diagram',
  'whiteboard-url': 'the sketch',
  'live-coding-duplicates': 'the coding',
  'scenario-login': 'the outage',
  'code-debug-average': 'the broken function',
  'drag-drop-registration': 'the signup steps',
  'roleplay-billing': 'the customer chat',
}

const STEP_FOR: Record<string, string> = {
  'diagram-arch': 'intro-diagram',
  'whiteboard-url': 'intro-whiteboard',
  'live-coding-duplicates': 'intro-live-coding',
  'scenario-login': 'intro-scenario',
  'code-debug-average': 'intro-debug',
  'drag-drop-registration': 'intro-drag-drop',
  'roleplay-billing': 'intro-roleplay',
}

type IssueNote = { label?: string; note?: string; nodeId?: string }

function mentioned(text: string, words: string[]) {
  const lower = text.toLowerCase()
  return words.some((word) => {
    if (word.includes(' ')) return lower.includes(word)
    return new RegExp(`\\b${word}\\b`, 'i').test(lower)
  })
}

function issueName(issue: { nodeId: string; label: string }) {
  if (issue.nodeId === 'payment') return 'the payment bypass'
  if (issue.nodeId === 'db') return 'the shared database'
  return issue.label
}

function clip(text: string, max = 90) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`
}

function humanList(items: string[]) {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`
}

function issuesOf(submission?: ActivitySubmission): IssueNote[] {
  const raw = submission?.payload.issues
  return Array.isArray(raw) ? (raw as IssueNote[]) : []
}

function resultsOf(submission?: ActivitySubmission) {
  const raw = submission?.payload.results
  if (!Array.isArray(raw)) return null
  const total = raw.length
  const passed = raw.filter(
    (item) => item && typeof item === 'object' && (item as { passed?: boolean }).passed,
  ).length
  return { passed, total }
}

function candidateText(ctx: PathContext) {
  return ctx.messages
    .filter((message) => message.type === 'candidate_message')
    .map((message) => message.content)
    .join('\n')
}

export function hasTechnicalSignal(answer: string) {
  return mentioned(answer, [
    'node',
    'express',
    'postgres',
    'python',
    'django',
    'flask',
    'api',
    'sql',
    'react',
    'java',
    'go',
    'transaction',
    'lock',
    'auth',
    'database',
  ])
}

export function debriefPrompt(activityId: string, submission?: ActivitySubmission) {
  if (activityId === 'diagram-arch') {
    const noted = issuesOf(submission).filter((issue) => issue.note?.trim() && issue.label)
    if (noted.length === 0) {
      return 'You sent the diagram back without marking anything. Did it look fine, or were you not sure?'
    }
    if (noted.length === 1) {
      return `You marked ${noted[0].label} and wrote “${clip(noted[0].note ?? '', 80)}”. Why that one?`
    }
    const names = humanList(noted.map((issue) => issue.label ?? 'that box'))
    return `You marked ${names}. Which would you fix first, and why?`
  }

  if (activityId === 'whiteboard-url') {
    const explanation = String(submission?.payload.explanation ?? '').trim()
    if (explanation) {
      return `You wrote “${clip(explanation, 80)}”. Where does a new short link actually get saved?`
    }
    return 'Walk me through the sketch. Where does a new short link get saved?'
  }

  if (activityId === 'live-coding-duplicates') {
    const code = String(submission?.payload.code ?? '')
    const results = resultsOf(submission) ?? passCount(evaluateDuplicatesCode(code))
    if (code.toLowerCase().includes('write your solution here')) {
      return 'You sent the starter back. What was the first thing you were going to try?'
    }
    if (results.passed === results.total) {
      return 'That handled the examples. What happens if the list is empty?'
    }
    return `Some of the examples didn’t come back right (${results.passed} of ${results.total}). Where do you think it slips?`
  }

  if (activityId === 'scenario-login') {
    const history = submission?.payload.history
    const first = Array.isArray(history) ? String(history[0] ?? '') : ''
    if (first) {
      return `You started with “${clip(first, 80)}”. If that didn’t stop the failures, what’s the next call?`
    }
    return 'If that first move didn’t stop the failures, what’s the next call?'
  }

  if (activityId === 'code-debug-average') {
    const code = String(submission?.payload.code ?? '')
    const mode = String(submission?.payload.mode ?? 'debug')
    const results =
      resultsOf(submission) ??
      passCount(mode === 'complete' ? evaluateClampCompletion(code) : evaluateAverageDebug(code))
    if (results.passed === results.total && results.total > 0) {
      return mode === 'complete'
        ? 'That keeps the number in range. What happens at the edges — exactly min, exactly max?'
        : 'You got the average working. What was actually wrong with it?'
    }
    return 'It’s still off. What did you try?'
  }

  if (activityId === 'drag-drop-registration') {
    const order = (submission?.payload.order as string[]) ?? []
    const labels = (submission?.payload.labels as string[]) ?? []
    const result = evaluateSequence(order)
    const first = labels[0] ?? 'that step'
    if (result.isPerfect) {
      return 'That order works. Why send the email before you mark them as signed up?'
    }
    return `You put “${first}” first. Why start there?`
  }

  if (activityId === 'roleplay-billing') {
    return 'Jordan wanted it fixed today. What would you actually do in the next hour?'
  }

  return 'Talk me through what you just did.'
}

function passCount(results: { passed: boolean }[]) {
  return {
    passed: results.filter((result) => result.passed).length,
    total: results.length,
  }
}

function pickActivity(answer: string, ctx: PathContext) {
  const done = new Set(ctx.completedActivities)
  if (done.size >= MAX_TASKS) return null

  const text = answer.toLowerCase()
  const ranked: string[] = []
  if (mentioned(text, ['cache', 'scale', 'traffic', 'queue', 'redis', 'design', 'shorten', 'load', 'sketch'])) {
    ranked.push('whiteboard-url')
  }
  if (mentioned(text, ['deploy', 'rollback', 'outage', 'incident', 'login', 'monitor', 'dashboard', 'production', 'release', 'ship'])) {
    ranked.push('scenario-login')
  }
  if (mentioned(text, ['bug', 'broken', 'average', 'nan', 'crash', 'off by', 'empty list'])) {
    ranked.push('code-debug-average')
  }
  if (mentioned(text, ['function', 'loop', 'array', 'duplicate', 'implement', 'algorithm'])) {
    ranked.push('live-coding-duplicates')
  }
  if (mentioned(text, ['customer', 'refund', 'support', 'ticket', 'charge', 'sorry'])) {
    ranked.push('roleplay-billing')
  }
  if (mentioned(text, ['order', 'step', 'sequence', 'register', 'signup', 'sign up'])) {
    ranked.push('drag-drop-registration')
  }

  const chosen = ranked.find((id) => !done.has(id))
  if (chosen) return chosen

  if (done.size >= 2) return null

  const history = candidateText(ctx).toLowerCase()
  const diagram = ctx.submissions['diagram-arch']
  const selected = (diagram?.payload.selectedNodeIds as string[]) ?? []
  const review = evaluateDiagramSelection(selected)
  if (diagram && review.matched.length === 0 && !done.has('code-debug-average')) {
    return 'code-debug-average'
  }
  if (mentioned(history, ['login', 'auth', 'jwt', 'token', 'session', 'oauth']) && !done.has('scenario-login')) {
    return 'scenario-login'
  }
  if (!done.has('live-coding-duplicates')) return 'live-coding-duplicates'
  if (!done.has('whiteboard-url')) return 'whiteboard-url'
  return null
}

function hookPhrase(answer: string) {
  const text = answer.toLowerCase()
  if (mentioned(text, ['payment', 'gateway', 'bypass'])) return 'The payment path is a fair thing to start with.'
  if (mentioned(text, ['database', 'shared', 'schema'])) return 'The shared database is a real problem.'
  if (mentioned(text, ['cache', 'scale', 'traffic', 'redis'])) return 'Since you brought up scale.'
  if (mentioned(text, ['login', 'auth', 'token', 'session'])) return 'Since login came up.'
  if (mentioned(text, ['transaction', 'lock', 'isolation'])) return 'You were clear on the locking.'
  if (mentioned(text, ['customer', 'refund', 'sorry'])) return 'You’re thinking about the person on the other end.'
  if (answer.trim().length < 12) return 'That’s pretty short, so I’ll show you something.'
  return 'Ok.'
}

function bridge(activityId: string, answer: string) {
  const lead = hookPhrase(answer)
  switch (activityId) {
    case 'whiteboard-url':
      return `${lead} Let’s put it on a sketch. Say you’re building a URL shortener — how would you put the backend together?`
    case 'live-coding-duplicates':
      return `${lead} Let’s see it in code. Write a function that returns the numbers that show up more than once.`
    case 'code-debug-average':
      return `${lead} Have a look at this function. It should average a list of numbers, and it doesn’t.`
    case 'scenario-login':
      return `${lead} Different situation. You just shipped an update and about 40% of people can’t log in. What do you do first?`
    case 'roleplay-billing':
      return `${lead} I’ll be a customer who got charged twice. Reply the way you would if this landed with you.`
    case 'drag-drop-registration':
      return `${lead} Put these signup steps in the order you’d actually do them.`
    default:
      return `${lead} Have a look at this.`
  }
}

function closingQuestion(ctx: PathContext) {
  const last = ctx.completedActivities[ctx.completedActivities.length - 1]
  if (last === 'diagram-arch') return 'Before we stop — if you opened that diagram again, what would you mark?'
  if (last === 'live-coding-duplicates') return 'Before we stop — anything you’d change in that function?'
  if (last === 'code-debug-average') return 'Before we stop — what would you check before calling that fixed?'
  if (last === 'whiteboard-url') return 'Before we stop — what would you add to that sketch if the link got popular?'
  if (last === 'scenario-login') return 'Before we stop — who would you tell, and what would you say?'
  if (last === 'roleplay-billing') return 'Before we stop — what would you write in the follow-up email?'
  if (last === 'drag-drop-registration') return 'Before we stop — which of those steps could you skip, and what breaks?'
  return 'Before we wrap up, anything you want to add?'
}

function goodbye(answer: string, ctx: PathContext) {
  const first = sampleCandidate.name.split(' ')[0]
  const covered = humanList(
    ctx.completedActivities.map((id) => SPOKEN[id]).filter(Boolean),
  )
  const kept = answer.trim().length > 40 ? ' I’ll keep what you just said in the notes.' : ''
  if (!covered) return `That’s us, ${first}. Thanks for your time.${kept}`
  return `That’s us, ${first}. Thanks. I’ll look back at ${covered}.${kept}`
}

export function respondToDebrief(
  stepId: string,
  answer: string,
  ctx: PathContext,
): InterviewAction & { aiMessage: string } {
  if (stepId === 'q-close') {
    return {
      type: 'complete',
      aiMessage: goodbye(answer, ctx),
      nextStepId: 'complete',
    }
  }

  const nextActivity = pickActivity(answer, ctx)
  if (!nextActivity) {
    return {
      type: 'follow_up',
      aiMessage: closingQuestion(ctx),
      nextStepId: 'q-close',
    }
  }

  return {
    type: 'open_activity',
    activityId: nextActivity,
    aiMessage: bridge(nextActivity, answer),
    nextStepId: STEP_FOR[nextActivity] ?? 'q-close',
  }
}

function clampScore(value: number) {
  return Math.max(38, Math.min(94, Math.round(value)))
}

function openingAnswers(messages: InterviewMessage[]) {
  const answers: string[] = []
  for (const message of messages) {
    if (message.type === 'activity_submission' || message.type === 'activity_intro') break
    if (message.type === 'candidate_message') answers.push(message.content)
  }
  return answers
}

function debriefAnswers(messages: InterviewMessage[]) {
  const answers: string[] = []
  let seenSubmission = false
  for (const message of messages) {
    if (message.type === 'activity_submission') {
      seenSubmission = true
      continue
    }
    if (seenSubmission && message.type === 'candidate_message') answers.push(message.content)
  }
  return answers
}

export function buildCompletionSummary(input: {
  messages: InterviewMessage[]
  submissions: Record<string, ActivitySubmission>
  completedActivities: string[]
  completedQuestions: number
}): InterviewSummary {
  const firstName = sampleCandidate.name.split(' ')[0]
  const categories: InterviewSummary['categories'] = []
  const strengths: string[] = []
  const improvements: string[] = []

  const opening = openingAnswers(input.messages).map((answer) => answer.trim()).filter(Boolean)
  const first = opening[0] ?? ''
  const best = opening.reduce((longest, answer) => (answer.length > longest.length ? answer : longest), first)
  if (best) {
    const techHits = [
      'node',
      'postgres',
      'python',
      'api',
      'sql',
      'database',
      'transaction',
      'auth',
    ].filter((word) => best.toLowerCase().includes(word))
    const score = clampScore(best.length < 30 ? 46 : 58 + techHits.length * 10)
    const named = techHits.length
      ? `Named ${humanList(techHits)}.`
      : 'Didn’t name a language or a database.'
    const thinStart = first !== best && first.length < 24
    categories.push({
      name: 'How they talked about their work',
      score,
      note: thinStart
        ? `The first reply was “${clip(first, 40)}”. Asked again, they said “${clip(best, 110)}”. ${named}`
        : `Said “${clip(best, 110)}”. ${named}`,
    })
    if (techHits.length >= 2) strengths.push(`Named real tools: ${humanList(techHits)}.`)
    if (best.length < 30) {
      improvements.push(`The answer about their work was only “${clip(best, 60)}”, so it was hard to tell what they’ve shipped.`)
    }
  }

  const diagram = input.submissions['diagram-arch']
  if (diagram) {
    const selected = (diagram.payload.selectedNodeIds as string[]) ?? []
    const review = evaluateDiagramSelection(selected)
    const notes = issuesOf(diagram).filter((issue) => issue.note?.trim())
    const score = clampScore(36 + review.matched.length * 24 + (notes.length > 0 ? 8 : 0))
    const marked = notes.length
      ? humanList(notes.map((issue) => `${issue.label} (“${clip(issue.note ?? '', 50)}”)`))
      : 'nothing'
    const missed = review.missed.map((issue) => issueName(issue))
    const missLine = missed.length ? ` Didn’t mark ${humanList(missed)}.` : ' Both intended problems were marked.'
    categories.push({
      name: 'The diagram',
      score,
      note: `Marked ${marked}.${missLine}`,
    })
    if (review.missed.length === 0 && review.matched.length > 0) {
      strengths.push('Marked both problems on the diagram: the payment bypass and the shared database.')
    } else if (review.matched.length > 0) {
      strengths.push(`On the diagram, caught ${humanList(review.matched.map((issue) => issueName(issue)))}.`)
    }
    if (missed.length) {
      improvements.push(`On the diagram, missed ${humanList(missed)}.`)
    }
    if (notes.length === 0) {
      improvements.push('Sent the diagram without a note, so the marks had no explanation.')
    }
  }

  for (const activityId of input.completedActivities) {
    if (activityId === 'diagram-arch') continue
    const submission = input.submissions[activityId]
    const spoken = SPOKEN[activityId] ?? activityId
    const detail = taskNote(activityId, submission)
    if (!detail) continue
    categories.push({
      name: spoken.charAt(0).toUpperCase() + spoken.slice(1),
      score: detail.score,
      note: detail.note,
    })
    if (detail.strength) strengths.push(detail.strength)
    if (detail.improvement) improvements.push(detail.improvement)
  }

  const debriefs = debriefAnswers(input.messages)
  if (debriefs.length) {
    const longest = [...debriefs].sort((a, b) => b.length - a.length)[0]
    const thin = debriefs.filter((answer) => answer.trim().length < 20)
    const score = clampScore(longest.trim().length > 80 ? 84 : longest.trim().length > 30 ? 72 : 50)
    categories.push({
      name: 'How they explained it afterwards',
      score,
      note: `After a task, said “${clip(longest, 120)}”. ${
        thin.length
          ? `${thin.length === 1 ? 'One reply was' : `${thin.length} replies were`} only a few words, so those didn’t add much.`
          : 'The follow-ups were long enough to tell what they were thinking.'
      }`,
    })
    if (longest.trim().length > 40) strengths.push(`Explained a decision afterwards: “${clip(longest, 90)}”.`)
    if (thin.length) improvements.push('A follow-up after a task was only a few words, so the decision wasn’t explained.')
  }

  if (strengths.length === 0) strengths.push('Stayed in the interview and answered what was asked.')
  if (improvements.length === 0) {
    improvements.push('The sitting didn’t surface a clear gap. A longer one would ask about traffic and empty inputs.')
  }

  const covered = humanList(
    input.completedActivities.map((id) => SPOKEN[id]).filter(Boolean),
  )
  const skipped = activityCatalog
    .map((item) => item.id)
    .filter((id) => !input.completedActivities.includes(id))
    .map((id) => SPOKEN[id])
  const skippedLine = skipped.length
    ? ` Didn’t get to ${humanList(skipped)}, because the conversation went elsewhere.`
    : ''

  return {
    jobTitle: 'Junior Software Engineer',
    companyName: 'Acme Technologies',
    questionsCompleted: input.completedQuestions,
    activitiesCompleted: input.completedActivities.map(
      (id) => activityCatalog.find((item) => item.id === id)?.title ?? id,
    ),
    categories,
    strengths: strengths.slice(0, 3),
    improvements: improvements.slice(0, 3),
    closingMessage: `Notes for ${firstName}, from this sitting.${covered ? ` Covered ${covered}.` : ''}${skippedLine} This is a sample write-up of what was said and submitted. It isn’t a hiring decision.`,
    isPrototype: true,
  }
}

function taskNote(activityId: string, submission?: ActivitySubmission) {
  if (!submission) return null

  if (activityId === 'live-coding-duplicates') {
    const code = String(submission.payload.code ?? '')
    const results = resultsOf(submission) ?? passCount(evaluateDuplicatesCode(code))
    const untouched = code.toLowerCase().includes('write your solution here')
    return {
      score: clampScore(untouched ? 40 : 45 + (results.total ? (results.passed / results.total) * 45 : 0)),
      note: untouched
        ? 'The coding answer was still the starter. Nothing had been written yet, so the examples didn’t pass.'
        : `${results.passed} of ${results.total} examples passed.`,
      strength: results.passed === results.total && results.total > 0 ? 'The duplicates function passed the examples.' : undefined,
      improvement: untouched
        ? 'Left the coding starter as it was.'
        : results.passed < results.total
          ? `The duplicates function passed ${results.passed} of ${results.total} examples.`
          : undefined,
    }
  }

  if (activityId === 'code-debug-average') {
    const code = String(submission.payload.code ?? '')
    const mode = String(submission.payload.mode ?? 'debug')
    const results =
      resultsOf(submission) ??
      passCount(mode === 'complete' ? evaluateClampCompletion(code) : evaluateAverageDebug(code))
    const label = mode === 'complete' ? 'range function' : 'average'
    return {
      score: clampScore(40 + (results.total ? (results.passed / results.total) * 50 : 0)),
      note: `${results.passed} of ${results.total} checks passed on the ${label}.`,
      strength: results.passed === results.total && results.total > 0 ? `Fixed the ${label}.` : undefined,
      improvement:
        results.passed < results.total ? `The ${label} still failed ${results.total - results.passed} check${results.total - results.passed === 1 ? '' : 's'}.` : undefined,
    }
  }

  if (activityId === 'scenario-login') {
    const history = Array.isArray(submission.payload.history)
      ? (submission.payload.history as string[])
      : []
    const waited = history.some((line) => line.toLowerCase().includes('wait 15'))
    const rolled = history.some((line) => line.toLowerCase().includes('roll'))
    return {
      score: clampScore(waited ? 52 : rolled ? 70 : 78),
      note: history.length
        ? `On the outage, the moves were: ${humanList(history.map((line) => `“${clip(line, 60)}”`))}. ${
            waited
              ? 'Waiting while login was already failing for about 40% of people.'
              : 'They acted on it instead of waiting.'
          }`
        : 'The outage was submitted without a recorded decision.',
      strength: !waited && history.length ? `On the outage, started with “${clip(history[0], 70)}”.` : undefined,
      improvement: waited ? 'On the outage, the first move was to wait 15 minutes while login was already failing.' : undefined,
    }
  }

  if (activityId === 'whiteboard-url') {
    const count = Number(submission.payload.elementCount ?? 0)
    const explanation = String(submission.payload.explanation ?? '').trim()
    return {
      score: clampScore(48 + Math.min(count, 6) * 6 + (explanation ? 10 : 0)),
      note: explanation
        ? `The sketch had ${count} boxes. They wrote “${clip(explanation, 100)}”.`
        : `The sketch had ${count} boxes and no note, so we only know the boxes were there.`,
      strength: explanation ? `On the sketch, wrote “${clip(explanation, 80)}”.` : undefined,
      improvement: explanation ? undefined : 'The sketch had no note, so the request path wasn’t explained.',
    }
  }

  if (activityId === 'drag-drop-registration') {
    const order = (submission.payload.order as string[]) ?? []
    const labels = (submission.payload.labels as string[]) ?? []
    const result = evaluateSequence(order)
    return {
      score: clampScore(40 + (result.correctPositions / Math.max(result.total, 1)) * 50),
      note: `Signup order: ${humanList(labels.length ? labels : order)}. ${result.correctPositions} of ${result.total} were in the place we’d do them.`,
      strength: result.isPerfect ? 'Put the signup steps in a workable order: check, create, save, email, then mark them signed up.' : undefined,
      improvement: result.isPerfect ? undefined : `Signup order matched ${result.correctPositions} of ${result.total} places.`,
    }
  }

  if (activityId === 'roleplay-billing') {
    const messages = Array.isArray(submission.payload.messages)
      ? (submission.payload.messages as { speaker?: string; content?: string }[])
      : []
    const replies = messages.filter((message) => message.speaker === 'candidate' && message.content)
    const joined = replies.map((message) => message.content ?? '').join(' ')
    const owned = mentioned(joined, ['refund', '24', 'email', 'ticket', 'today', 'i’ll', "i'll", 'i will'])
    const apology = mentioned(joined, ['sorry', 'apolog'])
    return {
      score: clampScore(50 + (apology ? 12 : 0) + (owned ? 18 : 0)),
      note: replies.length
        ? `Told Jordan “${clip(replies[0].content ?? '', 100)}”. ${
            owned
              ? 'That names a next step.'
              : 'It doesn’t say what happens next.'
          }`
        : 'The customer chat was submitted with no reply.',
      strength: owned ? 'In the customer chat, named a next step (a refund, a time, or an email).' : undefined,
      improvement: owned ? undefined : 'In the customer chat, didn’t say who would fix the charge or when.',
    }
  }

  return null
}
