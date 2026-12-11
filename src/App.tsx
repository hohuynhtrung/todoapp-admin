import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RequireAuth from "@/components/auth/RequireAuth";
import RequirePermission from "@/components/auth/RequirePermission";
import { AuditProvider } from "@/contexts/AuditProvider";
import { AuthProvider } from "@/contexts/AuthProvider";
import { RolesProvider } from "@/contexts/RolesProvider";
import { ToastProvider } from "@/contexts/ToastProvider";
import { UsersProvider } from "@/contexts/UsersProvider";
import AdminLayout from "@/layouts/AdminLayout";
import AuditLogsPage from "@/pages/Audit/AuditLogsPage";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import LoginPage from "@/pages/Login/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import PermissionsPage from "@/pages/Permissions/PermissionsPage";
import PlaceholderPage from "@/pages/PlaceholderPage";
import RolesPage from "@/pages/Roles/RolesPage";
import UsersPage from "@/pages/Users/UsersPage";

export default function App() {
  return (
    <ToastProvider>
      <AuditProvider>
        <RolesProvider>
          <UsersProvider>
            <AuthProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="login" element={<LoginPage />} />

                  <Route element={<RequireAuth />}>
                    <Route element={<AdminLayout />}>
                      <Route
                        index
                        element={<Navigate to="/dashboard" replace />}
                      />
                      <Route path="dashboard" element={<DashboardPage />} />
                      <Route
                        path="users"
                        element={
                          <RequirePermission permission="users:view">
                            <UsersPage />
                          </RequirePermission>
                        }
                      />
                      <Route
                        path="roles"
                        element={
                          <RequirePermission permission="roles:view">
                            <RolesPage />
                          </RequirePermission>
                        }
                      />
                      <Route
                        path="permissions"
                        element={
                          <RequirePermission permission="roles:view">
                            <PermissionsPage />
                          </RequirePermission>
                        }
                      />
                      <Route
                        path="audit-logs"
                        element={
                          <RequirePermission permission="audit:view">
                            <AuditLogsPage />
                          </RequirePermission>
                        }
                      />
                      {/* Trang dưới đây sẽ được thay bằng trang thật ở bước sau */}
                      <Route
                        path="settings"
                        element={
                          <RequirePermission permission="settings:view">
                            <PlaceholderPage
                              title="Settings"
                              description="Your profile and security settings."
                              step={6}
                            />
                          </RequirePermission>
                        }
                      />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Route>
                </Routes>
              </BrowserRouter>
            </AuthProvider>
          </UsersProvider>
        </RolesProvider>
      </AuditProvider>
    </ToastProvider>
  );
}
