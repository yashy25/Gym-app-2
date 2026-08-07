import { Routes, Route } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./components/AppLayout";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import WorkoutPlans from "./pages/WorkoutPlans";
import WorkoutPlanDetail from "./pages/WorkoutPlanDetail";
import AiGenerator from "./pages/AiGenerator";
import Groups from "./pages/Groups";
import GroupDetail from "./pages/GroupDetail";
import GymLog from "./pages/GymLog";
import CalorieTracker from "./pages/CalorieTracker";
import AppleHealth from "./pages/AppleHealth";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="plans" element={<WorkoutPlans />} />
          <Route path="plans/:planId" element={<WorkoutPlanDetail />} />
          <Route path="ai-generator" element={<AiGenerator />} />
          <Route path="groups" element={<Groups />} />
          <Route path="groups/:groupId" element={<GroupDetail />} />
          <Route path="log" element={<GymLog />} />
          <Route path="calories" element={<CalorieTracker />} />
          <Route path="apple-health" element={<AppleHealth />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
