import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RequireAuth from "@/components/auth/RequireAuth";
import RequirePermission from "@/components/auth/RequirePermission";
import { AuditProvider } from "@/contexts/AuditProvider";
import { AuthProvider } from "@/contexts/AuthProvider";
import { PreferencesProvider } from "@/contexts/PreferencesProvider";
import { RolesProvider } from "@/contexts/RolesProvider";
import { SettingsProvider } from "@/contexts/SettingsProvider";
import { ToastProvider } from "@/contexts/ToastProvider";
import { UsersProvider } from "@/contexts/UsersProvider";
import AdminLayout from "@/layouts/AdminLayout";
import AuditLogsPage from "@/pages/Audit/AuditLogsPage";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import LoginPage from "@/pages/Login/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import PermissionsPage from "@/pages/Permissions/PermissionsPage";
import RolesPage from "@/pages/Roles/RolesPage";
import SettingsPage from "@/pages/Settings/SettingsPage";
import UsersPage from "@/pages/Users/UsersPage";

export default function App() {
  return (
    <ToastProvider>
      <AuditProvider>
        <SettingsProvider>
          <PreferencesProvider>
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
                          {/* Phần cá nhân ai cũng dùng được; quyền settings:* chỉ quản tab System */}
                          <Route path="settings" element={<SettingsPage />} />
                          <Route path="*" element={<NotFoundPage />} />
                        </Route>
                      </Route>
                    </Routes>
                  </BrowserRouter>
                </AuthProvider>
              </UsersProvider>
            </RolesProvider>
          </PreferencesProvider>
        </SettingsProvider>
      </AuditProvider>
    </ToastProvider>
  );
}
