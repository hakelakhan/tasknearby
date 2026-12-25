
import { Navigate, Routes, Route } from "react-router";
import LoginPage from "../screens/public/LoginPage";
import MainLayout from "../shared/layouts/MainLayout";
import CreateTaskPage from "../screens/secured/CreateTaskPage";
import NearbyTasksPage from "../screens/secured/NearbyTasksPage";
import TaskDetailsPage from "../screens/secured/TaskDetailsPage";
import MyTasksPage from "../screens/secured/MyTasksPage";
import LiveTrackingPage from "../screens/secured/LiveTrackingPage";
import ProfilePage from "../screens/secured/ProfilePage";

function AppRoutes() {
  return (
    <Routes>
      {/* Pages WITHOUT the header */}

      {/* Pages WITH the header */}
      <Route element={<MainLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/tasks-nearby" replace />} />
        <Route path="/tasks-nearby" element={<NearbyTasksPage />} />
        <Route path="/tasks/:taskId" element={<TaskDetailsPage />} />
        <Route path="/create-task" element={<CreateTaskPage />} />
        <Route path="/my-tasks" element={<MyTasksPage />} />
        <Route path="/tasks/:taskId/tracking" element={<LiveTrackingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;