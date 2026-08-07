import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import PlansPage from './pages/PlansPage';
import PlanDetailPage from './pages/PlanDetailPage';
import PlanEditorPage from './pages/PlanEditorPage';
import AiGeneratorPage from './pages/AiGeneratorPage';
import GymLogPage from './pages/GymLogPage';
import CaloriesPage from './pages/CaloriesPage';
import ProfilePage from './pages/ProfilePage';

function Protected({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route path="/" element={<Protected><DashboardPage /></Protected>} />
      <Route path="/plans" element={<Protected><PlansPage /></Protected>} />
      <Route path="/plans/new" element={<Protected><PlanEditorPage /></Protected>} />
      <Route path="/plans/:id" element={<Protected><PlanDetailPage /></Protected>} />
      <Route path="/plans/:id/edit" element={<Protected><PlanEditorPage /></Protected>} />
      <Route path="/ai-generator" element={<Protected><AiGeneratorPage /></Protected>} />
      <Route path="/log" element={<Protected><GymLogPage /></Protected>} />
      <Route path="/calories" element={<Protected><CaloriesPage /></Protected>} />
      <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
