import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RolesProvider } from "@/contexts/RolesProvider";
import { ToastProvider } from "@/contexts/ToastProvider";
import { UsersProvider } from "@/contexts/UsersProvider";
import AdminLayout from "@/layouts/AdminLayout";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import NotFoundPage from "@/pages/NotFoundPage";
import PermissionsPage from "@/pages/Permissions/PermissionsPage";
import PlaceholderPage from "@/pages/PlaceholderPage";
import RolesPage from "@/pages/Roles/RolesPage";
import UsersPage from "@/pages/Users/UsersPage";

export default function App() {
  return (
    <ToastProvider>
      <UsersProvider>
        <RolesProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AdminLayout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="roles" element={<RolesPage />} />
                <Route path="permissions" element={<PermissionsPage />} />

                {/* Các trang dưới đây sẽ được thay bằng trang thật ở các bước sau */}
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
        </RolesProvider>
      </UsersProvider>
    </ToastProvider>
  );
}
