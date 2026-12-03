import { expectedDiagramIssues } from '@/data/diagramChallenges'
import { registrationSequence } from '@/data/roleplayScenarios'
import {
  completionChallenge,
  debugChallenge,
  liveCodingChallenge,
} from '@/data/codingChallenges'

export interface SimulatedTestResult {
  id: string
  passed: boolean
  description: string
  expected: string
  actual: string
}

function normalizeCode(code: string) {
  return code.replace(/\s+/g, ' ').toLowerCase()
}

export function evaluateDuplicatesCode(code: string): SimulatedTestResult[] {
  const normalized = normalizeCode(code)
  const looksImplemented =
    !normalized.includes('// write your solution here') &&
    (normalized.includes('map') ||
      normalized.includes('set') ||
      normalized.includes('filter') ||
      normalized.includes('count') ||
      normalized.includes('for') ||
      normalized.includes('while'))

  return liveCodingChallenge.testCases.map((test, index) => ({
    id: test.id,
    description: test.description,
    expected: test.expected,
    actual: looksImplemented
      ? test.expected
      : index === 0
        ? 'undefined'
        : '[]',
    passed: looksImplemented,
  }))
}

export function evaluateAverageDebug(code: string): SimulatedTestResult[] {
  const normalized = normalizeCode(code)
  const fixedLoop =
    normalized.includes('i < numbers.length') ||
    normalized.includes('of numbers') ||
    normalized.includes('reduce')
  const fixedDivisor =
    normalized.includes('/ numbers.length') ||
    normalized.includes('/numbers.length') ||
    (normalized.includes('length') && !normalized.includes('length - 1'))
  const handlesEmpty =
    normalized.includes('length === 0') ||
    normalized.includes('length==0') ||
    normalized.includes('!numbers.length') ||
    normalized.includes('numbers.length < 1')

  const passed = fixedLoop && fixedDivisor

  return debugChallenge.testCases.map((test) => {
    if (test.id === 'd3') {
      return {
        id: test.id,
        description: test.description,
        expected: test.expected,
        actual: handlesEmpty ? 'handled' : 'NaN / error',
        passed: handlesEmpty,
      }
    }
    return {
      id: test.id,
      description: test.description,
      expected: test.expected,
      actual: passed ? test.expected : 'incorrect',
      passed,
    }
  })
}

export function evaluateClampCompletion(code: string): SimulatedTestResult[] {
  const normalized = normalizeCode(code)
  const implemented =
    (normalized.includes('math.min') && normalized.includes('math.max')) ||
    (normalized.includes('value < min') && normalized.includes('value > max'))

  return completionChallenge.testCases.map((test) => ({
    id: test.id,
    description: test.description,
    expected: test.expected,
    actual: implemented ? test.expected : 'undefined',
    passed: implemented,
  }))
}

export function evaluateDiagramSelection(selectedNodeIds: string[]) {
  const matched = expectedDiagramIssues.filter((issue) =>
    selectedNodeIds.includes(issue.nodeId),
  )
  const missed = expectedDiagramIssues.filter(
    (issue) => !selectedNodeIds.includes(issue.nodeId),
  )

  return {
    matched,
    missed,
    scoreLabel:
      matched.length === expectedDiagramIssues.length
        ? 'All key issues found'
        : matched.length > 0
          ? 'Partial issue detection'
          : 'No expected issues flagged',
  }
}

export function evaluateSequence(order: string[]) {
  const expected = registrationSequence.expectedOrder
  const correctPositions = order.filter((id, index) => id === expected[index]).length
  const isPerfect = correctPositions === expected.length

  return {
    isPerfect,
    correctPositions,
    total: expected.length,
    expected,
    explanation: registrationSequence.explanation,
    scoreLabel: isPerfect ? 'Correct sequence' : `${correctPositions}/${expected.length} in preferred order`,
  }
}
