import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import DashboardPage from "@/modules/dashboard/pages/DashboardPage";

/**
 * Dashboard module routes (protected + RBAC).
 */
export const dashboardRoutes = (
  <Route element={<RoleGuard route={ROUTES.DASHBOARD} />}>
    <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
  </Route>
);
