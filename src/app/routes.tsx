import { Navigate, Route, Routes } from 'react-router-dom'
import { InterviewLaunchPage } from '@/pages/InterviewLaunchPage'
import { InterviewPreparationPage } from '@/pages/InterviewPreparationPage'
import { InterviewSessionPage } from '@/pages/InterviewSessionPage'
import { InterviewSummaryPage } from '@/pages/InterviewSummaryPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<InterviewLaunchPage />} />
      <Route path="/prepare" element={<InterviewPreparationPage />} />
      <Route path="/interview" element={<InterviewSessionPage />} />
      <Route path="/summary" element={<InterviewSummaryPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
