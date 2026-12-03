import { Badge } from '@/components/ui/badge'

interface ActivityStatusProps {
  status: 'not_started' | 'in_progress' | 'completed'
}

export function ActivityStatus({ status }: ActivityStatusProps) {
  if (status === 'completed') return <Badge variant="success">Completed</Badge>
  if (status === 'in_progress') return <Badge>In progress</Badge>
  return <Badge variant="secondary">Not started</Badge>
}
