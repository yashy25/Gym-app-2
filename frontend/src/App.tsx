import { Routes, Route } from "react-router-dom";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Dashboard } from "./pages/Dashboard";
import { WorkoutPlans } from "./pages/WorkoutPlans";
import { WorkoutPlanDetail } from "./pages/WorkoutPlanDetail";
import { AIGenerator } from "./pages/AIGenerator";
import { GymLog } from "./pages/GymLog";
import { CalorieTracker } from "./pages/CalorieTracker";
import { Groups } from "./pages/Groups";
import { GroupDetail } from "./pages/GroupDetail";
import { Integrations } from "./pages/Integrations";
import { Profile } from "./pages/Profile";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="plans" element={<WorkoutPlans />} />
        <Route path="plans/:id" element={<WorkoutPlanDetail />} />
        <Route path="ai-generator" element={<AIGenerator />} />
        <Route path="gym-log" element={<GymLog />} />
        <Route path="calories" element={<CalorieTracker />} />
        <Route path="groups" element={<Groups />} />
        <Route path="groups/:id" element={<GroupDetail />} />
        <Route path="integrations" element={<Integrations />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}
