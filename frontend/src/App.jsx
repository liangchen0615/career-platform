import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import SummaryPage from './pages/SummaryPage';
import ReportsPage from './pages/ReportsPage';
import ReportDetailPage from './pages/ReportDetailPage';
import ResumeBreakdownPage from './pages/ResumeBreakdownPage';

function AppContent() {
  return (
    <AuthProvider>
      <Routes>
        {/* 认证页面 */}
        <Route path="/auth" element={<AuthPage />} />
        
        {/* 主应用页面（需要登录） */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout currentPage="home">
              <HomePage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/home" element={
          <ProtectedRoute>
            <Layout currentPage="home">
              <HomePage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/upload" element={
          <ProtectedRoute>
            <Layout currentPage="upload">
              <UploadPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/summary" element={
          <ProtectedRoute>
            <Layout currentPage="summary">
              <SummaryPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/reports" element={
          <ProtectedRoute>
            <Layout currentPage="reports">
              <ReportsPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/report/:id" element={
          <ProtectedRoute>
            <Layout currentPage="reports">
              <ReportDetailPage />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/resume-breakdown/:resumeId" element={
          <ProtectedRoute>
            <ResumeBreakdownPage />
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
