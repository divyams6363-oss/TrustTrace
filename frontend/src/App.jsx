import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Detector from './pages/Detector'
import AnalysisResult from './pages/AnalysisResult'
import LearningHub from './pages/LearningHub'
import Quiz from './pages/Quiz'
import ReportScam from './pages/ReportScam'
import Profile from './pages/Profile'
import ScanHistory from './pages/ScanHistory'
import DigitalArrest from './pages/DigitalArrest'
import AppAwareness from './pages/AppAwareness'
import Admin from './pages/Admin'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import { getSessionRole } from './services/api'

function AdminRoute({ children }) {
  return getSessionRole() === 'admin' ? children : <Dashboard />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/detector" element={<Detector />} />
        <Route path="/analyze-message" element={<Detector initialType="message" />} />
        <Route path="/analyze-url" element={<Detector initialType="url" />} />
        <Route path="/digital-arrest" element={<DigitalArrest />} />
        <Route path="/app-awareness" element={<AppAwareness />} />
        <Route path="/scan-history" element={<ScanHistory />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/reports" element={<AdminRoute><Admin /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path="/analysis-result" element={<AnalysisResult />} />
        <Route path="/learning" element={<LearningHub />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/report-scam" element={<ReportScam />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App