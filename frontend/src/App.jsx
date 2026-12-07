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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/detector" element={<Detector />} />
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