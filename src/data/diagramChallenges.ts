import type { Edge, Node } from '@xyflow/react'
import type { DiagramIssue } from '@/types/assessment'

export const diagramNodes: Node[] = [
  {
    id: 'client',
    type: 'default',
    position: { x: 40, y: 140 },
    data: { label: 'Client App' },
    style: {
      background: '#eef8f6',
      border: '1px solid #278a79',
      borderRadius: 12,
      padding: 10,
      fontWeight: 600,
      width: 140,
    },
  },
  {
    id: 'gateway',
    type: 'default',
    position: { x: 240, y: 140 },
    data: { label: 'API Gateway' },
    style: {
      background: '#f6f7f9',
      border: '1px solid #8592a8',
      borderRadius: 12,
      padding: 10,
      fontWeight: 600,
      width: 140,
    },
  },
  {
    id: 'auth',
    type: 'default',
    position: { x: 460, y: 40 },
    data: { label: 'Auth Service' },
    style: {
      background: '#f6f7f9',
      border: '1px solid #8592a8',
      borderRadius: 12,
      padding: 10,
      fontWeight: 600,
      width: 140,
    },
  },
  {
    id: 'order',
    type: 'default',
    position: { x: 460, y: 140 },
    data: { label: 'Order Service' },
    style: {
      background: '#f6f7f9',
      border: '1px solid #8592a8',
      borderRadius: 12,
      padding: 10,
      fontWeight: 600,
      width: 140,
    },
  },
  {
    id: 'payment',
    type: 'default',
    position: { x: 460, y: 250 },
    data: { label: 'Payment Service' },
    style: {
      background: '#fff7ed',
      border: '1px solid #b45309',
      borderRadius: 12,
      padding: 10,
      fontWeight: 600,
      width: 140,
    },
  },
  {
    id: 'db',
    type: 'default',
    position: { x: 700, y: 140 },
    data: { label: 'Shared Database' },
    style: {
      background: '#fff7ed',
      border: '1px solid #b45309',
      borderRadius: 12,
      padding: 10,
      fontWeight: 600,
      width: 150,
    },
  },
]

export const diagramEdges: Edge[] = [
  { id: 'e1', source: 'client', target: 'gateway', animated: true },
  { id: 'e2', source: 'gateway', target: 'auth' },
  { id: 'e3', source: 'gateway', target: 'order' },
  {
    id: 'e4',
    source: 'client',
    target: 'payment',
    label: 'Direct (bypass)',
    style: { stroke: '#b45309' },
    labelStyle: { fill: '#b45309', fontWeight: 600 },
  },
  { id: 'e5', source: 'order', target: 'db' },
  { id: 'e6', source: 'payment', target: 'db' },
  { id: 'e7', source: 'auth', target: 'db' },
]

export const expectedDiagramIssues: DiagramIssue[] = [
  {
    id: 'issue-bypass',
    nodeId: 'payment',
    label: 'Client bypasses API gateway to Payment Service',
    explanation:
      'The client connects directly to Payment Service, skipping the gateway. This weakens authentication, rate limiting and centralised security controls.',
  },
  {
    id: 'issue-shared-db',
    nodeId: 'db',
    label: 'All services share a single database',
    explanation:
      'A shared database couples services tightly, makes independent scaling harder and increases the blast radius of schema changes.',
  },
]

export const diagramChallenge = {
  id: 'diagram-arch',
  title: 'This backend',
  description:
    'Click a box that looks wrong, then write why.',
  guidance:
    'Do that for each problem you see.',
}
