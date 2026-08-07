import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import OAuthSuccess from './pages/OAuthSuccess';
import Dashboard from './pages/Dashboard';
import WorkoutPlans from './pages/WorkoutPlans';
import CreatePlan from './pages/CreatePlan';
import PlanDetail from './pages/PlanDetail';
import AIGenerator from './pages/AIGenerator';
import GymLog from './pages/GymLog';
import CalorieTracker from './pages/CalorieTracker';
import Groups from './pages/Groups';
import GroupDetail from './pages/GroupDetail';
import AppleHealth from './pages/AppleHealth';
import Profile from './pages/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import AuthGuard from './components/AuthGuard';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/oauth-success" element={<OAuthSuccess />} />
      <Route
        path="/onboarding"
        element={
          <AuthGuard>
            <Onboarding />
          </AuthGuard>
        }
      />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/plans" element={<ProtectedRoute><WorkoutPlans /></ProtectedRoute>} />
      <Route path="/plans/new" element={<ProtectedRoute><CreatePlan /></ProtectedRoute>} />
      <Route path="/plans/:id" element={<ProtectedRoute><PlanDetail /></ProtectedRoute>} />
      <Route path="/ai-generator" element={<ProtectedRoute><AIGenerator /></ProtectedRoute>} />
      <Route path="/gym-log" element={<ProtectedRoute><GymLog /></ProtectedRoute>} />
      <Route path="/calories" element={<ProtectedRoute><CalorieTracker /></ProtectedRoute>} />
      <Route path="/groups" element={<ProtectedRoute><Groups /></ProtectedRoute>} />
      <Route path="/groups/:id" element={<ProtectedRoute><GroupDetail /></ProtectedRoute>} />
      <Route path="/apple-health" element={<ProtectedRoute><AppleHealth /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
    </Routes>
  );
}

export default App;
