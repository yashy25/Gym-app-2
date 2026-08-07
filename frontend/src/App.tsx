import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import WorkoutPlansPage from "./pages/WorkoutPlansPage";
import WorkoutPlanDetailPage from "./pages/WorkoutPlanDetailPage";
import CreatePlanPage from "./pages/CreatePlanPage";
import AiGeneratorPage from "./pages/AiGeneratorPage";
import GroupsPage from "./pages/GroupsPage";
import GroupDetailPage from "./pages/GroupDetailPage";
import LogWorkoutPage from "./pages/LogWorkoutPage";
import CalorieTrackerPage from "./pages/CalorieTrackerPage";
import AppleHealthPage from "./pages/AppleHealthPage";
import ProfilePage from "./pages/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/plans" element={<WorkoutPlansPage />} />
        <Route path="/plans/new" element={<CreatePlanPage />} />
        <Route path="/plans/:planId" element={<WorkoutPlanDetailPage />} />
        <Route path="/ai-generator" element={<AiGeneratorPage />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/:groupId" element={<GroupDetailPage />} />
        <Route path="/log" element={<LogWorkoutPage />} />
        <Route path="/calories" element={<CalorieTrackerPage />} />
        <Route path="/apple-health" element={<AppleHealthPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
