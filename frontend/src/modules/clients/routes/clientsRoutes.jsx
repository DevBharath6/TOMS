import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import ClientsListPage from "@/modules/clients/pages/ClientsListPage";
import ClientDetailsPage from "@/modules/clients/pages/ClientDetailsPage";

export const clientsRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.CLIENTS} />}>
      <Route path={ROUTES.CLIENTS} element={<ClientsListPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.CLIENT_DETAIL} />}>
      <Route path={ROUTES.CLIENT_DETAIL} element={<ClientDetailsPage />} />
    </Route>
  </>
);
