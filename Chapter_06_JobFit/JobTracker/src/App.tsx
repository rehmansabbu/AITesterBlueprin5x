import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/layout/Layout'
import { DataProvider } from './context/DataContext'
import { ToastProvider } from './context/ToastContext'
import Analytics from './pages/Analytics'
import Applications from './pages/Applications'
import Companies from './pages/Companies'
import Dashboard from './pages/Dashboard'
import FollowUps from './pages/FollowUps'
import Interviews from './pages/Interviews'
import Resumes from './pages/Resumes'
import Settings from './pages/Settings'

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="applications" element={<Applications />} />
                <Route path="interviews" element={<Interviews />} />
                <Route path="follow-ups" element={<FollowUps />} />
                <Route path="companies" element={<Companies />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="resumes" element={<Resumes />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}
