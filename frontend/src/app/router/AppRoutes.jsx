import { Navigate, Route, Routes } from "react-router-dom";
import { AuthLayout, DashboardLayout } from "@/app/layouts";
import NotFoundPage from "@/app/pages/NotFoundPage";
import ProtectedRoute from "@/components/common/ProtectedRoute";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import { getDefaultRouteForRole } from "@/constants/permissions";
import { useAuth } from "@/context/AuthContext";
import { Loader2 } from "lucide-react";
import { authRoutes } from "@/modules/auth/routes/authRoutes";
import { protectedRouteConfig } from "./protectedRouteConfig.jsx";
import { clientsRoutes } from "@/modules/clients/routes/clientsRoutes";
import { programsRoutes } from "@/modules/programs/routes/programsRoutes";
import { trainersRoutes } from "@/modules/trainers/routes/trainersRoutes";

function RootRedirect() {
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return <Navigate to={getDefaultRouteForRole(user?.role)} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route element={<AuthLayout />}>{authRoutes}</Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {protectedRouteConfig.map(({ path, element }) => (
            <Route key={path} element={<RoleGuard route={path} />}>
              <Route path={path} element={element} />
            </Route>
          ))}
          {clientsRoutes}
          {programsRoutes}
          {trainersRoutes}
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
