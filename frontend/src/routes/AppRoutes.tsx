
import { Routes, Route } from "react-router";
import LoginPage from "../screens/public/LoginPage";
import MainLayout from "../shared/layouts/MainLayout";
import CreateTaskPage from "../screens/secured/CreateTaskPage";
// import NearbyTasksPage from "../screens/..."; (pages you'll create)

function AppRoutes() {
  return (
    <Routes>
      {/* Pages WITHOUT the header */}

      {/* Pages WITH the header */}
      <Route element={<MainLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<div>Nearby tasks (coming soon)</div>} />
        <Route path="/create-task" element={<CreateTaskPage />} />
        {/* <Route path="/my-tasks" element={<MyTasksPage />} /> */}
        {/* <Route path="/profile" element={<ProfilePage />} /> */}
      </Route>
    </Routes>
  );
}

export default AppRoutes;