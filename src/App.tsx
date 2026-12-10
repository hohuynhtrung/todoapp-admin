import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "@/layouts/AdminLayout";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import NotFoundPage from "@/pages/NotFoundPage";
import PlaceholderPage from "@/pages/PlaceholderPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />

          {/* Các trang dưới đây sẽ được thay bằng trang thật ở các bước sau */}
          <Route
            path="users"
            element={
              <PlaceholderPage
                title="Users"
                description="Manage user accounts and their roles."
                step={2}
              />
            }
          />
          <Route
            path="roles"
            element={
              <PlaceholderPage
                title="Roles"
                description="Define what each role can do."
                step={3}
              />
            }
          />
          <Route
            path="permissions"
            element={
              <PlaceholderPage
                title="Permissions"
                description="Review every permission in the system."
                step={3}
              />
            }
          />
          <Route
            path="audit-logs"
            element={
              <PlaceholderPage
                title="Audit logs"
                description="Track who changed what, and when."
                step={4}
              />
            }
          />
          <Route
            path="settings"
            element={
              <PlaceholderPage
                title="Settings"
                description="Your profile and security settings."
                step={6}
              />
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
