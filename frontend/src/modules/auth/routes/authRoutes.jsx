import { Route } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import LoginPage from "@/modules/auth/pages/LoginPage";

/**
 * Auth module routes (public).
 * @see docs/FRONTEND_ARCHITECTURE_v1.md
 */
export const authRoutes = <Route path={ROUTES.LOGIN} element={<LoginPage />} />;
