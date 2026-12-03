import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { InterviewShell } from '@/components/layout/InterviewShell'
import { useInterviewStore } from '@/store/interviewStore'

export function InterviewSessionPage() {
  const navigate = useNavigate()
  const sessionStatus = useInterviewStore((s) => s.sessionStatus)

  useEffect(() => {
    if (sessionStatus === 'completed') {
      navigate('/summary', { replace: true })
      return
    }
    if (sessionStatus !== 'active') {
      navigate('/', { replace: true })
    }
  }, [sessionStatus, navigate])

  if (sessionStatus !== 'active') {
    return null
  }

  return <InterviewShell />
}
