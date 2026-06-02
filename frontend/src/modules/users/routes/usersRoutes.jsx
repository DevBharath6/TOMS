import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import UsersListPage from "@/modules/users/pages/UsersListPage";

export const usersRoutes = (
  <Route element={<RoleGuard route={ROUTES.USERS} />}>
    <Route path={ROUTES.USERS} element={<UsersListPage />} />
  </Route>
);
