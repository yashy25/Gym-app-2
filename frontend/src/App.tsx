import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/AppLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Plans from "./pages/Plans";
import PlanDetail from "./pages/PlanDetail";
import PlanEditor from "./pages/PlanEditor";
import Groups from "./pages/Groups";
import GroupDetail from "./pages/GroupDetail";
import GymLog from "./pages/GymLog";
import AICoach from "./pages/AICoach";
import CalorieTracker from "./pages/CalorieTracker";
import AppleHealth from "./pages/AppleHealth";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/plans/new" element={<PlanEditor />} />
          <Route path="/plans/:planId" element={<PlanDetail />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/groups/:groupId" element={<GroupDetail />} />
          <Route path="/gym-log" element={<GymLog />} />
          <Route path="/ai-coach" element={<AICoach />} />
          <Route path="/calories" element={<CalorieTracker />} />
          <Route path="/apple-health" element={<AppleHealth />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
