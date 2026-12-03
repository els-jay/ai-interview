import type { CodingChallenge } from '@/types/assessment'

export const liveCodingChallenge: CodingChallenge = {
  id: 'live-coding-duplicates',
  title: 'Numbers that show up twice',
  mode: 'live',
  language: 'javascript',
  instructions:
    'Return every number that shows up more than once. Order doesn’t matter.',
  starterCode: `function findDuplicates(numbers) {
  // Write your solution here
}
`,
  solutionHint: 'Use a frequency map or Set to track seen values.',
  testCases: [
    {
      id: 't1',
      input: '[1, 2, 3, 2]',
      expected: '[2]',
      description: 'Single duplicate',
    },
    {
      id: 't2',
      input: '[4, 4, 5, 6, 6]',
      expected: '[4, 6]',
      description: 'Multiple duplicates',
    },
    {
      id: 't3',
      input: '[1, 2, 3]',
      expected: '[]',
      description: 'No duplicates',
    },
  ],
}

export const debugChallenge: CodingChallenge = {
  id: 'code-debug-average',
  title: 'This average is wrong',
  mode: 'debug',
  language: 'javascript',
  instructions:
    'This should return the average. It breaks on an empty list, and the maths is off. Fix it.',
  starterCode: `function average(numbers) {
  let total = 0;
  for (let i = 0; i <= numbers.length; i++) {
    total += numbers[i];
  }
  return total / (numbers.length - 1);
}
`,
  solutionHint: 'Watch the loop bounds and empty-list handling.',
  testCases: [
    {
      id: 'd1',
      input: '[2, 4, 6]',
      expected: '4',
      description: 'Simple average',
    },
    {
      id: 'd2',
      input: '[10]',
      expected: '10',
      description: 'Single value',
    },
    {
      id: 'd3',
      input: '[]',
      expected: 'null or throw',
      description: 'Empty array edge case',
    },
  ],
}

export const completionChallenge: CodingChallenge = {
  id: 'code-complete-clamp',
  title: 'Keep a number in range',
  mode: 'complete',
  language: 'javascript',
  instructions:
    'Finish this so the number stays between min and max.',
  starterCode: `function clamp(value, min, max) {
  // Complete this implementation
}
`,
  solutionHint: 'Use Math.min and Math.max.',
  testCases: [
    { id: 'c1', input: '5, 0, 10', expected: '5', description: 'Within range' },
    { id: 'c2', input: '-2, 0, 10', expected: '0', description: 'Below min' },
    { id: 'c3', input: '15, 0, 10', expected: '10', description: 'Above max' },
  ],
}
