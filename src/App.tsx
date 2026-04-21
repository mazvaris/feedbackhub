import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FeedbackProvider } from '@/context/FeedbackContext';
import { AppShell } from '@/components/layout/AppShell';
import { BoardPage } from '@/pages/BoardPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { FeedbackDetailPage } from '@/pages/FeedbackDetailPage';
import { NewFeedbackPage } from '@/pages/NewFeedbackPage';
import { RelativeFeedbackPage } from '@/pages/RelativeFeedbackPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
  return (
    <FeedbackProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/new" element={<NewFeedbackPage />} />
          <Route path="/relative" element={<RelativeFeedbackPage />} />
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="board" element={<BoardPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="feedback/:id" element={<FeedbackDetailPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FeedbackProvider>
  );
}
