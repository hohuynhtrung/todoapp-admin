import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import RequireAuth from "@/components/auth/RequireAuth";
import RequirePermission from "@/components/auth/RequirePermission";
import { useAuth } from "@/contexts/auth-context";
import { AuthProvider } from "@/contexts/AuthProvider";
import { PreferencesProvider } from "@/contexts/PreferencesProvider";
import { RolesProvider } from "@/contexts/RolesProvider";
import { SettingsProvider } from "@/contexts/SettingsProvider";
import { ToastProvider } from "@/contexts/ToastProvider";
import AdminLayout from "@/layouts/AdminLayout";
import AuditLogsPage from "@/pages/Audit/AuditLogsPage";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import LoginPage from "@/pages/Login/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import PermissionsPage from "@/pages/Permissions/PermissionsPage";
import RolesPage from "@/pages/Roles/RolesPage";
import SettingsPage from "@/pages/Settings/SettingsPage";
import UsersPage from "@/pages/Users/UsersPage";
import ContentPage from "@/pages/Content/ContentPage";
import ReportsPage from "@/pages/Reports/ReportsPage";

// Dữ liệu nền theo từng người dùng: đổi người đăng nhập thì provider được tạo lại từ đầu
function DataProviders({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <SettingsProvider key={user?.id ?? "anonymous"}>
      <RolesProvider>{children}</RolesProvider>
    </SettingsProvider>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <PreferencesProvider>
        <AuthProvider>
          <BrowserRouter>
            <DataProviders>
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
                    <Route path="settings" element={<SettingsPage />} />
                    <Route
                      path="content"
                      element={
                        <RequirePermission permission="content:view">
                          <ContentPage />
                        </RequirePermission>
                      }
                    />
                    <Route
                      path="reports"
                      element={
                        <RequirePermission permission="content:view">
                          <ReportsPage />
                        </RequirePermission>
                      }
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Route>
              </Routes>
            </DataProviders>
          </BrowserRouter>
        </AuthProvider>
      </PreferencesProvider>
    </ToastProvider>
  );
}
